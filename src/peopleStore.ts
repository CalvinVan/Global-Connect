import { getAllConnections } from './connectionsStore'

// Static dummy profiles for everyone other than the signed-in user.
// There is no backend: these are hard-coded and never change.
export type PersonProfile = {
    slug: string
    name: string
    headline: string
    picture?: string
    school?: string
    skills: string[]
    experiences: string[]
}

export function slugify(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
}

type PersonData = Omit<PersonProfile, 'slug'>

const people: PersonData[] = [
    {
        name: 'Atreya Ghosh',
        headline: "Burger Flipper @ McDonald's",
        school: 'University of Texas at Dallas',
        skills: ['React', 'TypeScript', 'Human-computer interaction', 'Customer service'],
        experiences: [
            "Crew Member at McDonald's (2024 to present)",
            'Undergraduate Teaching Assistant, Intro to Programming at UT Dallas',
            'Front-end Intern at a Dallas fintech startup (Summer 2024)',
        ],
    },
    {
        name: 'Tom Holland',
        headline: 'Actor',
        school: 'BRIT School for Performing Arts',
        skills: ['Acting', 'Stunt work', 'Dance', 'Public speaking'],
        experiences: [
            'Lead role in a major superhero film franchise',
            "Stage debut in Billy Elliot the Musical, London's West End",
        ],
    },
    {
        name: 'Zendy Le',
        headline: "Hostess @ Chili's",
        school: 'University of Texas at Dallas',
        skills: ['Hospitality', 'Scheduling', 'Spanish'],
        experiences: [],
    },
    {
        name: 'Zenidy Le',
        headline: "Hostess @ Chili's",
        school: 'University of Texas at Dallas',
        skills: [],
        experiences: [
            "Host at Chili's Grill & Bar (2023 to present)",
            'Orientation Leader at UT Dallas',
        ],
    },
    {
        name: 'Leo dos Remedios',
        headline: "Delivery Boy @ Domino's Pizza",
        school: 'University of Texas at Dallas',
        skills: ['Python', 'Data analysis', 'Route planning', 'SQL'],
        experiences: [
            "Delivery Driver at Domino's Pizza (2023 to present)",
            'Research Assistant, Transportation Analytics Lab',
        ],
    },
    {
        name: 'Calvin Van',
        headline: 'Line Cook @ Waffle House',
        skills: ['Java', 'Spring Boot', 'Working under pressure'],
        experiences: [
            'Line Cook at Waffle House (2022 to present)',
            'Backend Engineering Intern at a logistics company (Summer 2025)',
        ],
    },
    {
        name: 'David Vu',
        headline: 'Hostess @ Gen Korean BBQ',
        school: 'University of North Texas',
        skills: ['Figma', 'UX research', 'Korean'],
        experiences: ['Host at Gen Korean BBQ House', 'Design Club Treasurer at UNT'],
    },
    {
        name: 'Chris Hansen',
        headline: 'TV Host @ Dateline NBC',
        school: 'Michigan State University',
        skills: ['Investigative journalism', 'Interviewing', 'On-camera presenting'],
        experiences: [
            'Correspondent and host at Dateline NBC',
            'Investigative reporter at local TV news stations in Michigan and Florida',
        ],
    },
    {
        name: 'Bruce Wayne',
        headline: 'CEO @ Wayne Tech Industries',
        school: 'Princeton University',
        skills: ['Leadership', 'Engineering', 'Philanthropy', 'Martial arts'],
        experiences: [
            'Chief Executive Officer at Wayne Enterprises',
            'Chair of the Wayne Foundation',
        ],
    },
    {
        name: 'Zendaya',
        headline: 'Actress',
        skills: [],
        experiences: [
            'Lead role in an Emmy-winning HBO drama series',
            'Lead role in a Disney Channel sitcom',
        ],
    },
    {
        name: 'Joe Biden',
        headline: 'Former President @ United States of America',
        school: 'University of Delaware',
        skills: ['Public policy', 'Diplomacy', 'Public speaking'],
        experiences: [
            'President of the United States (2021 to 2025)',
            'Vice President of the United States (2009 to 2017)',
            'U.S. Senator from Delaware (1973 to 2009)',
        ],
    },
]

const directory: Record<string, PersonProfile> = Object.fromEntries(
    people.map((person) => [slugify(person.name), { ...person, slug: slugify(person.name) }]),
)

export function getPersonBySlug(slug: string): PersonProfile | null {
    const person = directory[slug]
    if (person) return person

    // Connections added this session that have no dummy profile: show what we know.
    const connection = getAllConnections().find((c) => slugify(c.name) === slug)
    if (connection) {
        return { slug, name: connection.name, headline: connection.title, skills: [], experiences: [] }
    }
    return null
}
