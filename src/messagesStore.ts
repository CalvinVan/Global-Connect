export type Sender = 'me' | 'them'
export type MessageAttachment = {
    id: number
    fileName: string
    contentType: string
    data: string
}
export type ChatMessage = {
    id: number
    sender: Sender
    text: string
    attachments?: MessageAttachment[]
}

const ATTACHMENT_CONTENT_TYPES = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

// One object for the session: connection name -> that connection's chat history.
const STORAGE_KEY = 'global-connect-messages'

export const DEFAULT_THREAD: ChatMessage[] = [
    { id: 1, sender: 'me', text: 'Hello' },
    { id: 2, sender: 'them', text: 'Hello' },
]

function isMessageAttachment(value: unknown): value is MessageAttachment {
    return (
        typeof value === 'object' &&
        value !== null &&
        'id' in value &&
        'fileName' in value &&
        'contentType' in value &&
        'data' in value &&
        typeof value.id === 'number' &&
        typeof value.fileName === 'string' &&
        typeof value.contentType === 'string' &&
        ATTACHMENT_CONTENT_TYPES.includes(value.contentType) &&
        typeof value.data === 'string' &&
        value.data.startsWith(`data:${value.contentType};base64,`)
    )
}

function isChatMessage(value: unknown): value is ChatMessage {
    return (
        typeof value === 'object' &&
        value !== null &&
        'id' in value &&
        'sender' in value &&
        'text' in value &&
        typeof value.id === 'number' &&
        (value.sender === 'me' || value.sender === 'them') &&
        typeof value.text === 'string' &&
        (!('attachments' in value) ||
            (Array.isArray(value.attachments) && value.attachments.every(isMessageAttachment)))
    )
}

function readAll(): Record<string, ChatMessage[]> {
    try {
        const saved = sessionStorage.getItem(STORAGE_KEY)
        if (!saved) return {}
        const parsed: unknown = JSON.parse(saved)
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {}
        const threads: Record<string, ChatMessage[]> = {}
        for (const [name, thread] of Object.entries(parsed)) {
            if (!Array.isArray(thread)) continue
            threads[name] = thread.filter(isChatMessage).map(({ id, sender, text, attachments }) => ({
                id,
                sender,
                text,
                ...(attachments?.length ? { attachments } : {}),
            }))
        }
        return threads
    } catch {
        // storage blocked or invalid JSON — treat as no saved history
        return {}
    }
}

// Saved history for this connection, or null when nothing is saved yet.
export function getMessages(name: string): ChatMessage[] | null {
    const threads = readAll()
    return Object.hasOwn(threads, name) ? threads[name] : null
}

export function appendMessage(
    name: string,
    sender: Sender,
    text: string,
    base: ChatMessage[] = DEFAULT_THREAD,
    attachments: MessageAttachment[] = [],
): ChatMessage[] {
    const threads = readAll()
    const existing = Object.hasOwn(threads, name) ? threads[name] : base
    const id = Math.max(0, ...existing.map((message) => message.id)) + 1
    const updated = [...existing, {
        id,
        sender,
        text,
        ...(attachments.length ? { attachments } : {}),
    }]
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...threads, [name]: updated }))
    } catch {
        if (attachments.length) {
            throw new Error('The message and attachments could not be saved. Remove an attachment and try again.')
        }
    }
    return updated
}
