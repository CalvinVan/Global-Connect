import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { FaUserCircle } from 'react-icons/fa'
import Layout from '../components/Layout'
import AddConnectionModal from '../components/AddConnectionModal'
import ApplyJobModal from '../components/ApplyJobModal'
import { addConnection, getAllConnections, isConnected } from '../connectionsStore'
import { appendMessage, type MessageAttachment } from '../messagesStore'
import { getAllPeople, slugify } from '../peopleStore'
import './SearchPage.css'

type PersonResult = {
    kind: 'person'
    key: string
    name: string
    title: string
    connected: boolean
}

type JobResult = {
    kind: 'job'
    key: string
    name: string // company
    title: string // role
    description: string
    applied: boolean
}

type SearchResult = PersonResult | JobResult

type Job = Omit<JobResult, 'kind' | 'key'>

const jobs: Job[] = [
    { name: "McDonald's", title: 'Team Member', description: 'Lorem Ipsum Burger Flipper Role', applied: false },
    {
        name: 'Hamburger Cheeseburger Bigmac Whopper',
        title: 'Hamburger Cheeseburger Bigmac Whopper',
        description: 'Bigmac Bigmac Description',
        applied: true,
    },
]

function matches(query: string, ...fields: string[]): boolean {
    const needle = query.toLowerCase()
    return fields.some((field) => field.toLowerCase().includes(needle))
}

/** People (with or without a profile, connections first), then jobs, filtered by the query. */
function findResults(query: string): SearchResult[] {
    const people = new Map<string, PersonResult>()
    const addPerson = (name: string, title: string) => {
        const key = slugify(name)
        if (people.has(key) || !matches(query, name, title)) return
        people.set(key, { kind: 'person', key: `person-${key}`, name, title, connected: isConnected(name) })
    }
    for (const connection of getAllConnections()) addPerson(connection.name, connection.title)
    for (const person of getAllPeople()) addPerson(person.name, person.headline)

    const personResults = [...people.values()].sort((a, b) => Number(b.connected) - Number(a.connected))
    const jobResults: JobResult[] = jobs
        .filter((job) => matches(query, job.name, job.title))
        .map((job) => ({ ...job, kind: 'job', key: `job-${slugify(job.name)}-${slugify(job.title)}` }))

    return [...personResults, ...jobResults]
}

function SearchPage() {
    const [searchParams] = useSearchParams()
    const query = (searchParams.get('q') ?? '').trim()

    // Bumped after a connection request or job application so results re-read the stores.
    const [, setRevision] = useState(0)
    const [appliedJobs, setAppliedJobs] = useState<Set<string>>(() => new Set())
    const [selected, setSelected] = useState<SearchResult | null>(null)

    const results = query
        ? findResults(query).map((result) =>
            result.kind === 'job' && appliedJobs.has(result.key) ? { ...result, applied: true } : result,
        )
        : []

    const sendConnectionRequest = (person: PersonResult, text: string, attachments: MessageAttachment[]) => {
        appendMessage(person.name, 'me', text, [], attachments)
        addConnection({ name: person.name, title: person.title })
        setRevision((n) => n + 1)
    }

    const markApplied = (job: JobResult) => {
        setAppliedJobs((previous) => new Set(previous).add(job.key))
    }

    const referralConnections = getAllConnections().map((connection) => connection.name)

    let body
    if (!query) {
        body = <p className="search-empty">Type a name, company or job title in the search bar.</p>
    } else if (results.length === 0) {
        body = <p className="search-empty">No results for '{query}'</p>
    } else {
        body = (
            <ul className="search-results">
                {results.map((result) => (
                    <li key={result.key} className={result.kind === 'person' ? 'search-row search-row--person' : 'search-row'}>
                        <FaUserCircle className="search-avatar" aria-hidden="true" />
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
                                    className="search-action"
                                    disabled={result.kind === 'job' && result.applied}
                                    onClick={() => setSelected(result)}
                                >
                                    {result.kind === 'person'
                                        ? 'Add Connection'
                                        : result.applied ? 'Job Applied' : 'Apply for this job'}
                                </button>
                            )}
                    </li>
                ))}
            </ul>
        )
    }

    return (
        <Layout>
            {body}

            {selected?.kind === 'person' && (
                <AddConnectionModal
                    name={selected.name}
                    onSend={(text, attachments) => sendConnectionRequest(selected, text, attachments)}
                    onClose={() => setSelected(null)}
                />
            )}

            {selected?.kind === 'job' && (
                <ApplyJobModal
                    company={selected.name}
                    role={selected.title}
                    description={selected.description}
                    connections={referralConnections}
                    onApply={() => markApplied(selected)}
                    onClose={() => setSelected(null)}
                />
            )}
        </Layout>
    )
}

export default SearchPage
