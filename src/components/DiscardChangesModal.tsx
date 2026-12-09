import { useEffect, useRef, type MouseEvent, type SyntheticEvent } from 'react'
import './AddConnectionModal.css'
import './ApplyJobModal.css'

type DiscardChangesModalProps = {
    onKeepEditing: () => void
    onDiscard: () => void
}

function DiscardChangesModal({ onKeepEditing, onDiscard }: DiscardChangesModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const keepEditingRef = useRef<HTMLButtonElement>(null)

    // showModal() makes the rest of the page inert while the prompt is open
    useEffect(() => {
        const dialog = dialogRef.current
        dialog?.showModal()
        keepEditingRef.current?.focus()
        return () => dialog?.close()
    }, [])

    // Esc key counts as "Keep editing"
    const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
        event.preventDefault()
        onKeepEditing()
    }

    const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
        if (event.target === dialogRef.current) onKeepEditing()
    }

    return (
        <dialog
            ref={dialogRef}
            className="connection-modal"
            aria-labelledby="discard-changes-title"
            aria-describedby="discard-changes-hint"
            onCancel={handleCancel}
            onClick={handleBackdropClick}
        >
            <div className="connection-modal-body">
                <h2 id="discard-changes-title">Discard unsaved changes?</h2>
                <p id="discard-changes-hint" className="modal-hint">
                    You have edits to your profile that haven't been saved. If you leave now, they will be lost.
                </p>
                <div className="modal-buttons">
                    <button
                        ref={keepEditingRef}
                        type="button"
                        className="modal-action"
                        onClick={onKeepEditing}
                    >
                        Keep editing
                    </button>
                    <button type="button" className="modal-action" onClick={onDiscard}>
                        Discard
                    </button>
                </div>
            </div>
        </dialog>
    )
}

export default DiscardChangesModal
