import { useEffect, useRef, useState, type ChangeEvent, type MouseEvent, type SyntheticEvent } from 'react'
import { FaUserCircle } from 'react-icons/fa'
import { MdClose } from 'react-icons/md'
import { useProfile } from './Layout'
import type { MessageAttachment } from '../messagesStore'
import './AddConnectionModal.css'

const MAX_ATTACHMENT_SIZE = 1024 * 1024
const ATTACHMENT_TYPES: Record<string, string> = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}

type DraftAttachment = {
    id: number
    fileName: string
    contentType: string
    file?: File
    data?: string
}

type AddConnectionModalProps = {
    name: string
    onSend: (message: string, attachments: MessageAttachment[]) => void
    onClose: () => void
}

function readAttachment(file: File, contentType: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
            if (typeof reader.result !== 'string') {
                reject(new Error(`Could not read ${file.name}.`))
                return
            }
            const separator = reader.result.indexOf(',')
            if (separator < 0) {
                reject(new Error(`Could not read ${file.name}.`))
                return
            }
            resolve(`data:${contentType};base64,${reader.result.slice(separator + 1)}`)
        }
        reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
        reader.onabort = () => reject(new Error(`Could not read ${file.name}.`))
        reader.readAsDataURL(file)
    })
}

function AddConnectionModal({ name, onSend, onClose }: AddConnectionModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const nextAttachmentId = useRef(0)
    const { profile } = useProfile()
    const [draft, setDraft] = useState('')
    const [attachments, setAttachments] = useState<DraftAttachment[]>([])
    const [attachmentError, setAttachmentError] = useState('')
    const [sending, setSending] = useState(false)
    const [sent, setSent] = useState(false)

    // showModal() makes the rest of the page unclickable while the popup is open
    useEffect(() => {
        const dialog = dialogRef.current
        dialog?.showModal()
        return () => dialog?.close()
    }, [])

    // Esc key: let React state decide when the popup closes
    const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
        event.preventDefault()
        onClose()
    }

    // clicking the dimmed background (the dialog itself, not its content) closes it
    const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
        if (event.target === dialogRef.current) onClose()
    }

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.currentTarget.files ?? [])
        const added: DraftAttachment[] = []
        let error = ''

        for (const file of files) {
            const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
            const contentType = ATTACHMENT_TYPES[extension]
            if (!contentType) {
                error = 'Choose a PDF, DOC, or DOCX file.'
                continue
            }
            if (file.size > MAX_ATTACHMENT_SIZE) {
                error = 'Each attachment must be 1 MB or smaller.'
                continue
            }
            added.push({
                id: ++nextAttachmentId.current,
                fileName: file.name,
                contentType,
                file,
            })
        }

        if (added.length) {
            setAttachments((previous) => [...previous, ...added])
        }
        setAttachmentError(error)
        event.currentTarget.value = ''
    }

    const attachProfileResume = () => {
        const resume = profile.resume
        if (!resume) return
        if (attachments.some((attachment) => attachment.data === resume.data)) return

        setAttachments((previous) => [
            ...previous,
            {
                id: ++nextAttachmentId.current,
                fileName: resume.fileName,
                contentType: ATTACHMENT_TYPES.pdf,
                data: resume.data,
            },
        ])
        setAttachmentError('')
    }

    const sendMessage = async () => {
        const text = draft.trim()
        if (!text || sending) return

        setSending(true)
        setAttachmentError('')
        try {
            const messageAttachments = await Promise.all(attachments.map(async (attachment) => {
                const data = attachment.data ??
                    (attachment.file ? await readAttachment(attachment.file, attachment.contentType) : '')
                if (!data) throw new Error(`Could not read ${attachment.fileName}.`)
                return {
                    id: attachment.id,
                    fileName: attachment.fileName,
                    contentType: attachment.contentType,
                    data,
                }
            }))
            onSend(text, messageAttachments)
            setSent(true)
        } catch (error) {
            setAttachmentError(error instanceof Error ? error.message : 'The message could not be sent.')
        } finally {
            setSending(false)
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className="connection-modal"
            aria-labelledby="connection-modal-title"
            onCancel={handleCancel}
            onClick={handleBackdropClick}
        >
            <div className="connection-modal-body">
                <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
                    <MdClose size={28} />
                </button>

                <header className="modal-header">
                    <FaUserCircle className="modal-avatar" aria-hidden="true" />
                    <h2 id="connection-modal-title">{name}</h2>
                </header>

                {sent ? (
                    <div className="modal-success" role="status">
                        <p className="modal-success-title">Connection request sent</p>
                        <p>Your intro message was sent to {name} with the request.</p>
                        {attachments.length > 0 && (
                            <div>
                                <p>Files sent:</p>
                                <ul className="connection-attachment-list">
                                    {attachments.map((attachment) => (
                                        <li key={attachment.id}>{attachment.fileName}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        <button type="button" className="modal-action" onClick={onClose}>
                            Close
                        </button>
                    </div>
                ) : (
                    <>
                        <textarea
                            className="modal-message"
                            value={draft}
                            onChange={(event) => setDraft(event.target.value)}
                            placeholder="Send Introductory Message"
                            aria-label="Introductory message"
                            disabled={sending}
                        />
                        <label className="connection-attachment-control">
                            Attach file
                            <input
                                type="file"
                                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                multiple
                                onChange={handleFileChange}
                                disabled={sending}
                            />
                        </label>
                        <p className="connection-attachment-hint">PDF, DOC, or DOCX files up to 1 MB each.</p>
                        {profile.resume && (
                            <button
                                type="button"
                                className="connection-profile-resume"
                                onClick={attachProfileResume}
                                disabled={sending || attachments.some((attachment) => attachment.data === profile.resume?.data)}
                            >
                                Attach my profile resume ({profile.resume.fileName})
                            </button>
                        )}
                        {attachments.length > 0 && (
                            <ul className="connection-attachment-list" aria-label="Attached files">
                                {attachments.map((attachment) => (
                                    <li key={attachment.id}>
                                        <span>{attachment.fileName}</span>
                                        <button
                                            type="button"
                                            onClick={() => setAttachments((previous) =>
                                                previous.filter((item) => item.id !== attachment.id),
                                            )}
                                            disabled={sending}
                                            aria-label={`Remove ${attachment.fileName}`}
                                        >
                                            Remove
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {attachmentError && (
                            <p className="connection-attachment-error" role="alert">{attachmentError}</p>
                        )}
                        <button
                            type="button"
                            className="modal-action"
                            onClick={sendMessage}
                            disabled={!draft.trim() || sending}
                        >
                            {sending ? 'Sending...' : 'Send Message'}
                        </button>
                    </>
                )}
            </div>
        </dialog>
    )
}

export default AddConnectionModal
