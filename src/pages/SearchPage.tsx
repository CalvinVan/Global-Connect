import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { FaBriefcase, FaUserCircle } from 'react-icons/fa'
import Layout from '../components/Layout'
import AddConnectionModal from '../components/AddConnectionModal'
import ApplyJobModal from '../components/ApplyJobModal'
import { addConnection, getAllConnections, isConnected, isPending } from '../connectionsStore'
import { addApplication, isApplied } from '../applicationsStore'
import { appendMessage, type MessageAttachment } from '../messagesStore'
import { getAllPeople, slugify } from '../peopleStore'
import './SearchPage.css'

type PersonResult = {
    kind: 'person'
    key: string
    name: string
    title: string
    connected: boolean
    pending: boolean
}

type JobResult = {
    kind: 'job'
    key: string
    name: string
    title: string
    description: string
    experience: string
    pay: string
    location: string
    applied: boolean
}

type SearchResult = PersonResult | JobResult

type Tab = 'all' | 'people' | 'jobs'

const TABS: { id: Tab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'people', label: 'People' },
    { id: 'jobs', label: 'Jobs' },
]

type Job = Omit<JobResult, 'kind' | 'key' | 'applied'>

const jobs: Job[] = [
    {
        name: "McDonald's",
        title: 'Team Member',
        description: 'Take orders, prepare food and keep the restaurant clean during your shift.',
        experience: 'Entry level',
        pay: '$15 per hour',
        location: 'Richardson, TX',
    },
    {
        name: 'Hamburger Cheeseburger Bigmac Whopper',
        title: 'Hamburger Cheeseburger Bigmac Whopper',
        description: 'Cook burgers on the grill and help the team during busy hours.',
        experience: '1 year',
        pay: '$17 per hour',
        location: 'Dallas, TX',
    },
]

function matches(query: string, ...fields: string[]): boolean {
    const needle = query.toLowerCase()
    return fields.some((field) => field.toLowerCase().includes(needle))
}

function findResults(query: string): SearchResult[] {
    const people = new Map<string, PersonResult>()
    const addPerson = (name: string, title: string) => {
        const key = slugify(name)
        if (people.has(key) || !matches(query, name, title)) return
        people.set(key, { kind: 'person', key: `person-${key}`, name, title, connected: isConnected(name), pending: isPending(name) })
    }
    for (const connection of getAllConnections()) addPerson(connection.name, connection.title)
    for (const person of getAllPeople()) addPerson(person.name, person.headline)

    const personResults = [...people.values()].sort((a, b) => Number(b.connected) - Number(a.connected))
    const jobResults: JobResult[] = jobs
        .filter((job) => matches(query, job.name, job.title))
        .map((job) => {
            const key = `job-${slugify(job.name)}-${slugify(job.title)}`
            return { ...job, kind: 'job', key, applied: isApplied(key) }
        })

    return [...personResults, ...jobResults]
}

function SearchPage() {
    const [searchParams] = useSearchParams()
    const query = (searchParams.get('q') ?? '').trim()

    const [, setRevision] = useState(0)
    const [toast, setToast] = useState('')
    const [selected, setSelected] = useState<SearchResult | null>(null)
    const [tab, setTab] = useState<Tab>('all')

    const results = query ? findResults(query) : []

    const sendConnectionRequest = (person: PersonResult, text: string, attachments: MessageAttachment[]) => {
        appendMessage(person.name, 'me', text, [], attachments)
        addConnection({ name: person.name, title: person.title })
        setRevision((n) => n + 1)
    }

    const closeConnectionModal = (person: PersonResult) => {
        if (isPending(person.name)) {
            setToast(`Connection request sent to ${person.name}`)
            setTimeout(() => setToast(''), 3000)
        }
        setSelected(null)
    }

    const markApplied = (job: JobResult, resumeName: string, referral: string) => {
        addApplication({
            jobKey: job.key,
            company: job.name,
            role: job.title,
            resumeName,
            referral,
            date: new Date().toLocaleDateString(),
            status: 'Submitted',
        })
        setRevision((n) => n + 1)
    }

    const referralConnections = getAllConnections().map((connection) => connection.name)

    const people = results.filter((result) => result.kind === 'person')
    const jobResults = results.filter((result) => result.kind === 'job')
    const counts: Record<Tab, number> = { all: results.length, people: people.length, jobs: jobResults.length }

    const renderRow = (result: SearchResult) => (
        <li key={result.key} className={result.kind === 'person' ? 'search-row search-row--person' : 'search-row search-row--job'}>
            {result.kind === 'person'
                ? <FaUserCircle className="search-avatar" aria-hidden="true" />
                : <FaBriefcase className="search-avatar search-avatar--job" aria-hidden="true" />}
            <div className="search-info">
                <p className="search-name">
                    {result.kind === 'person'
                        ? (
                            <Link to={`/people/${slugify(result.name)}`} className="search-profile-link">
                                {result.name}
                            </Link>
                        )
                        : result.name}
                    {result.kind === 'person' && result.connected && (
                        <span className="search-badge">Connected</span>
                    )}
                </p>
                <p className="search-title">{result.title}</p>
            </div>
            {result.kind === 'person' && result.connected
                ? (
                    <Link
                        to={`/messages?name=${encodeURIComponent(result.name)}`}
                        className="search-action search-action--link"
                    >
                        Message
                    </Link>
                )
                : (
                    <button
                        type="button"
                        className={result.kind === 'job' ? 'search-action search-action--job' : 'search-action'}
                        disabled={result.kind === 'job' ? result.applied : result.pending}
                        onClick={() => setSelected(result)}
                    >
                        {result.kind === 'person'
                            ? result.pending ? 'Request Pending' : 'Connect'
                            : result.applied ? 'Applied' : 'Apply'}
                    </button>
                )}
        </li>
    )

    const renderSection = (heading: string, items: SearchResult[]) => (
        <section className="search-section" aria-labelledby={`search-heading-${heading.toLowerCase()}`}>
            <h2 id={`search-heading-${heading.toLowerCase()}`} className="search-heading">{heading}</h2>
            <ul className="search-results">{items.map(renderRow)}</ul>
        </section>
    )

    let body
    if (!query) {
        body = <p className="search-empty">Type a name, company or job title in the search bar.</p>
    } else if (counts[tab] === 0) {
        body = <p className="search-empty">No results for '{query}'</p>
    } else if (tab === 'people') {
        body = <ul className="search-results">{people.map(renderRow)}</ul>
    } else if (tab === 'jobs') {
        body = <ul className="search-results">{jobResults.map(renderRow)}</ul>
    } else {
        body = (
            <>
                {people.length > 0 && renderSection('People', people)}
                {jobResults.length > 0 && renderSection('Jobs', jobResults)}
            </>
        )
    }

    return (
        <Layout>
            {query && (
                <div className="search-tabs" role="tablist" aria-label="Result type">
                    {TABS.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={tab === id}
                            className={tab === id ? 'search-tab search-tab--selected' : 'search-tab'}
                            onClick={() => setTab(id)}
                        >
                            {label} <span className="search-tab-count">{counts[id]}</span>
                        </button>
                    ))}
                </div>
            )}

            {body}

            {toast && <p className="search-toast" role="status">{toast}</p>}

            {selected?.kind === 'person' && (
                <AddConnectionModal
                    name={selected.name}
                    onSend={(text, attachments) => sendConnectionRequest(selected, text, attachments)}
                    onClose={() => closeConnectionModal(selected)}
                />
            )}

            {selected?.kind === 'job' && (
                <ApplyJobModal
                    company={selected.name}
                    role={selected.title}
                    description={selected.description}
                    experience={selected.experience}
                    pay={selected.pay}
                    location={selected.location}
                    connections={referralConnections}
                    onApply={(resumeName, referral) => markApplied(selected, resumeName, referral)}
                    onClose={() => setSelected(null)}
                />
            )}
        </Layout>
    )
}

export default SearchPage
