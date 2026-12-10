import { useEffect, useRef, useState, type ChangeEvent, type MouseEvent, type SyntheticEvent } from 'react'
import { FaBriefcase } from 'react-icons/fa'
import { MdClose } from 'react-icons/md'
import { useProfile } from './Layout'
import './ApplyJobModal.css'
import './AddConnectionModal.css'

type ApplyJobModalProps = {
    company: string
    role: string
    description: string
    experience: string
    pay: string
    location: string
    connections: string[]
    onApply: (resumeName: string, referral: string) => void
    onClose: () => void
}

const MAX_RESUME_SIZE = 5 * 1024 * 1024
const RESUME_ERROR = 'Resume must be a PDF, DOC or DOCX under 5 MB'

function isValidResume(file: File): boolean {
    const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
    return ['pdf', 'doc', 'docx'].includes(extension) && file.size <= MAX_RESUME_SIZE
}

function ApplyJobModal({company, role, description, experience, pay, location, connections, onApply, onClose}: ApplyJobModalProps){
    const dialogRef = useRef<HTMLDialogElement>(null)
    const [resume, setResume] = useState<File | null>(null) // this will store a resume that we can send in
    const [referral, setReferral] = useState('') //Store referral given to job
    const [applied, setApplied] = useState(false) // store state on whether to job as already been applied for
    const [resumeName, setResumeName] = useState('')
    const [reviewing, setReviewing] = useState(false)
    const [resumeError, setResumeError] = useState('')
    const { profile } = useProfile()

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
    
    const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
        if (event.target === dialogRef.current) onClose()
    }

    const handleResumeChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null
        setResume(file)
        setResumeError(file && !isValidResume(file) ? RESUME_ERROR : '')
    }

    const submitApplication = () => {
        if (!resume) return
        if (!isValidResume(resume)) {
            setResumeError(RESUME_ERROR)
            return
        }
        setResumeName(resume.name)
        setReviewing(true)
    }

    const quickApply = () => {
        if (!profile.resume) return
        setResumeName(profile.resume.fileName)
        setReviewing(true)
    }

    const confirmApplication = () => {
        onApply(resumeName, referral)
        setReviewing(false)
        setApplied(true)
    }

    return(
        <dialog
            ref={dialogRef}
            className= "connection-modal"
            aria-labelledby= "job-modal-title"
            onCancel= {handleCancel}
            onClick= {handleBackdropClick}
        >
            <div className = "connection-modal-body">
                <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
                    <MdClose size={28} />
                </button>

                <header className = "modal-header">
                    <FaBriefcase className="modal-avatar" aria-hidden="true" />
                    <div>
                        <p className="modal-label">Job Title</p>
                        <h2 id= "job-modal-title">{role}</h2>
                    </div>
                </header>

                <p className="modal-company">
                    <strong>Company:</strong> {company}
                </p>
            
            {applied ? (
                <div className="modal-success" role="status">
                    <p className="modal-success-title"> Application submitted!</p>
                    <p>Your application for {role} at {company} was sent with {resumeName}.</p>
                    {referral && <p>Referred by {referral}.</p>}
                    <button type="button" className= "modal-action" onClick={onClose}> Close </button>

                </div>
            ) : reviewing ? (
                <div className="modal-success">
                    <p className="modal-label">Review your application</p>
                    <p><strong>Job:</strong> {role} at {company}</p>
                    <p><strong>Resume:</strong> {resumeName}</p>
                    <p><strong>Referral:</strong> {referral || 'None'}</p>
                    <div className="modal-buttons">
                        <button type="button" className="modal-action" onClick={() => setReviewing(false)}>
                            Back
                        </button>
                        <button type="button" className="modal-action" onClick={confirmApplication}>
                            Confirm application
                        </button>
                    </div>
                </div>
            ) : (
                <>
                <section className="modal-quick-apply" aria-label="Quick Apply">
                    {profile.resume ? (
                        <>
                            <p className="modal-hint">Quick Apply will send your profile resume: {profile.resume.fileName}</p>
                            <button type="button" className="modal-action" onClick={quickApply}>
                                Quick Apply
                            </button>
                        </>
                    ) : (
                        <p className="modal-hint">Save a resume on your Profile page to use Quick Apply.</p>
                    )}
                </section>

                <div>
                    <p className="modal-label">Description</p>
                    <p className="modal-description">{description}</p>
                </div>

                <p className="modal-company"><strong>Experience level:</strong> {experience}</p>
                <p className="modal-company"><strong>Pay:</strong> {pay}</p>
                <p className="modal-company"><strong>Location:</strong> {location}</p>

                <label className= "modal-field">
                    Resume
                    <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeChange} />
                </label>
                <p className="modal-hint">PDF, DOC or DOCX, up to 5 MB.</p>
                {resumeError && <p className="connection-attachment-error" role="alert">{resumeError}</p>}

                <label className= "modal-field">
                    Referral (optional)
                    <select value={referral} onChange={(event) => setReferral(event.target.value)} disabled={connections.length === 0}>
                    
                    <option value="">
                        {connections.length === 0 ? 'No Connections yet': 'No Referral'}
                    </option>
                    {connections.map((connection) => (
                        <option key={connection} value={connection}>
                            {connection}
                        </option>
                    ))}
                    </select>
                </label>

                <div className="modal-buttons">
                    <button
                        type="button"
                        className="modal-action"
                        onClick={submitApplication}
                        disabled={!resume}
                    >
                        Apply
                    </button>
                </div>
                </>
            )}
            </div>
        </dialog>
    )
}

export default ApplyJobModal