export type Connection = { name: string; title: string }

const STORAGE_KEY = 'global-connect-added-connections'

function isConnection(value: unknown): value is Connection {
    return (
        typeof value === 'object' &&
        value !== null &&
        'name' in value &&
        'title' in value &&
        typeof value.name === 'string' &&
        typeof value.title === 'string'
    )
}


export function getAddedConnections(): Connection[] {
    try {
        const saved = sessionStorage.getItem(STORAGE_KEY)
        if (!saved) return []
        const parsed: unknown = JSON.parse(saved)
        if (!Array.isArray(parsed)) return []
        return parsed.filter(isConnection).map(({ name, title }) => ({ name, title }))
    } catch {
        
        return []
    }
}

export function addConnection(connection: Connection): void {
    const existing = getAddedConnections()
    if (existing.some((c) => c.name === connection.name)) return
    try {
        sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify([...existing, { name: connection.name, title: connection.title }]),
        )
    } catch {
        // connection just won't persist across navigation
    }
}

export function isConnectionAdded(name: string): boolean {
    return getAddedConnections().some((c) => c.name === name)
}

// The one shared list of the signed-in user's connections. The home page, the
// Connections page and search all read names from here, so spellings stay in step.
const seedConnections: Connection[] = [
    { name: 'Atreya Ghosh', title: "Burger Flipper @ McDonald's" },
    { name: 'Tom Holland', title: 'Actor' },
    { name: 'Zenidy Le', title: "Hostess @ Chili's" },
    { name: 'Leo dos Remedios', title: "Delivery Boy @ Domino's Pizza" },
    { name: 'Calvin Van', title: 'Line Cook @ Waffle House' },
    { name: 'David Vu', title: 'Hostess @ Gen Korean BBQ' },
    { name: 'Chris Hansen', title: 'TV Host @ Dateline NBC' },
]

const TOP_CONNECTION_COUNT = 6

/** The connections featured on the home page: the first few of the shared list. */
export function getTopConnections(): Connection[] {
    return seedConnections.slice(0, TOP_CONNECTION_COUNT)
}

export function getAllConnections(): Connection[] {
    const allConnections = [...seedConnections]
    for (const connection of getAddedConnections()) {
        const alreadyAdded = allConnections.some((c) => c.name === connection.name)
        if (!alreadyAdded) {
            allConnections.push(connection)
        }
    }
    return allConnections
}

/** Whether this name is in the user's connections (seeded or added this session), ignoring case. */
export function isConnected(name: string): boolean {
    const wanted = name.toLowerCase()
    return getAllConnections().some((c) => c.name.toLowerCase() === wanted)
}
