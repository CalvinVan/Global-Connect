import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { FaUserCircle } from "react-icons/fa"
import { Link } from "react-router"
import { useBlocker } from "react-router"
import Layout, { useProfile, type Profile } from "../components/Layout"
import ProfileView from "../components/ProfileView"
import DiscardChangesModal from "../components/DiscardChangesModal"

const MAX_NAME_LENGTH = 60
const MAX_PERSON_NAME_LENGTH = 60
const MAX_STATUS_LENGTH = 120
const MAX_SCHOOL_LENGTH = 120
const MAX_RESUME_SIZE = 1024 * 1024
const USERNAME_REGEX = /^[A-Za-z0-9_.-]+$/
// Unicode-aware so names like "José", "Nguyễn" or "李" count as letters.
const HAS_LETTER = /\p{L}/u

type RequiredField = "firstName" | "lastName" | "name" | "title"
type FieldErrors = Partial<Record<RequiredField, string>>

const FIELD_ORDER: RequiredField[] = ["firstName", "lastName", "name", "title"]
const FIELD_IDS: Record<RequiredField, string> = {
    firstName: "profile-first-name",
    lastName: "profile-last-name",
    name: "profile-username",
    title: "profile-headline",
}

function validateField(field: RequiredField, rawValue: string): string {
    const value = rawValue.trim()
    switch (field) {
        case "firstName":
            if (!value) return "First name is required"
            return HAS_LETTER.test(value) ? "" : "First name must include at least one letter"
        case "lastName":
            if (!value) return "Last name is required"
            return HAS_LETTER.test(value) ? "" : "Last name must include at least one letter"
        case "title": return value ? "" : "Headline is required"
        case "name":
            if (!value) return "Username is required"
            return USERNAME_REGEX.test(value) ? "" : "Username can only contain letters, numbers, _ . -"
    }
}

type ProfileFormValues = {
    name: string
    firstName: string
    lastName: string
    title: string
    picture: string
    school: string
    skills: string
    experiences: string
    resume: Profile["resume"]
}

function toFormValues(profile: Profile): ProfileFormValues {
    return {
        name: profile.name,
        firstName: profile.firstName,
        lastName: profile.lastName,
        title: profile.title,
        picture: profile.picture,
        school: profile.school,
        skills: profile.skills.join("\n"),
        experiences: profile.experiences.join("\n"),
        resume: profile.resume,
    }
}

function isSameResume(a: Profile["resume"], b: Profile["resume"]) {
    if (a === null || b === null) return a === b
    return a.fileName === b.fileName && a.data === b.data
}

function ProfileForm() {
    const { profile, saveProfile } = useProfile()
    const [baseline, setBaseline] = useState(() => toFormValues(profile))
    const [name, setName] = useState(baseline.name)
    const [firstName, setFirstName] = useState(baseline.firstName)
    const [lastName, setLastName] = useState(baseline.lastName)
    const [title, setTitle] = useState(baseline.title)
    const [picture, setPicture] = useState(baseline.picture)
    const [school, setSchool] = useState(baseline.school)
    const [skills, setSkills] = useState(baseline.skills)
    const [experiences, setExperiences] = useState(baseline.experiences)
    const [resume, setResume] = useState(baseline.resume)
    const [message, setMessage] = useState("")
    const [errors, setErrors] = useState<FieldErrors>({})

    const values: Record<RequiredField, string> = { firstName, lastName, name, title }

    function checkField(field: RequiredField, value: string) {
        setErrors((current) => ({ ...current, [field]: validateField(field, value) }))
    }

    // Once a field shows an error, re-check on every keystroke so it clears as soon as it is fixed.
    function changeField(field: RequiredField, value: string, set: (value: string) => void) {
        set(value)
        if (errors[field]) checkField(field, value)
    }

    function fieldProps(field: RequiredField) {
        const error = errors[field]
        return {
            id: FIELD_IDS[field],
            required: true,
            "aria-invalid": Boolean(error),
            "aria-describedby": error ? `${FIELD_IDS[field]}-error` : undefined,
            onBlur: () => checkField(field, values[field]),
        }
    }

    function fieldError(field: RequiredField) {
        const error = errors[field]
        return error ? (
            <p id={`${FIELD_IDS[field]}-error`} className="profile-field-error">{error}</p>
        ) : null
    }

    const pictureInputRef = useRef<HTMLInputElement>(null)
    const resumeInputRef = useRef<HTMLInputElement>(null)

    const isDirty =
        name !== baseline.name ||
        firstName !== baseline.firstName ||
        lastName !== baseline.lastName ||
        title !== baseline.title ||
        picture !== baseline.picture ||
        school !== baseline.school ||
        skills !== baseline.skills ||
        experiences !== baseline.experiences ||
        !isSameResume(resume, baseline.resume)

    // In-app navigation (links, navigate(-1), back button) while there are unsaved edits
    const blocker = useBlocker(({ currentLocation, nextLocation }) =>
        isDirty && currentLocation.pathname !== nextLocation.pathname
    )

    // Reloading, closing the tab, or leaving the site while there are unsaved edits
    useEffect(() => {
        if (!isDirty) return
        function handleBeforeUnload(event: BeforeUnloadEvent) {
            event.preventDefault()
            event.returnValue = ""
        }
        window.addEventListener("beforeunload", handleBeforeUnload)
        return () => window.removeEventListener("beforeunload", handleBeforeUnload)
    }, [isDirty])

    function applyFormValues(values: ProfileFormValues) {
        setName(values.name)
        setFirstName(values.firstName)
        setLastName(values.lastName)
        setTitle(values.title)
        setPicture(values.picture)
        setSchool(values.school)
        setSkills(values.skills)
        setExperiences(values.experiences)
        setResume(values.resume)
    }

    function clearFileInputs() {
        if (pictureInputRef.current) pictureInputRef.current.value = ""
        if (resumeInputRef.current) resumeInputRef.current.value = ""
    }

    function handleCancel() {
        applyFormValues(baseline)
        clearFileInputs()
        setMessage("")
        setErrors({})
    }

    function handlePictureChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0]
        if (!file) return

        if (!file.type.startsWith("image/")) {
            setMessage("Choose an image file.")
            event.target.value = ""
            return
        }
        if (file.size > 2 * 1024 * 1024) {
            setMessage("Choose an image smaller than 2 MB.")
            event.target.value = ""
            return
        }

        const reader = new FileReader()
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setPicture(reader.result)
                setMessage("")
            }
        }
        reader.onerror = () => setMessage("The selected image could not be loaded.")
        reader.readAsDataURL(file)
    }

    function handleResumeChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0]
        if (!file) return

        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
            setMessage("Choose a PDF resume.")
            event.target.value = ""
            return
        }
        if (file.size > MAX_RESUME_SIZE) {
            setMessage("Choose a resume smaller than 1 MB.")
            event.target.value = ""
            return
        }

        const reader = new FileReader()
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setResume({ fileName: file.name, data: reader.result })
                setMessage("")
            }
        }
        reader.onerror = () => setMessage("The selected resume could not be loaded.")
        reader.readAsDataURL(file)
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const updatedProfile = {
            name: name.trim(),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            title: title.trim(),
            picture,
            school: school.trim(),
            skills: skills.split("\n").map((skill) => skill.trim()).filter(Boolean),
            experiences: experiences.split("\n").map((experience) => experience.trim()).filter(Boolean),
            resume,
        }
        const nextErrors: FieldErrors = {}
        for (const field of FIELD_ORDER) nextErrors[field] = validateField(field, values[field])
        setErrors(nextErrors)
        const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field])
        if (firstInvalid) {
            setMessage("")
            document.getElementById(FIELD_IDS[firstInvalid])?.focus()
            return
        }
        if (
            updatedProfile.name.length > MAX_NAME_LENGTH ||
            updatedProfile.firstName.length > MAX_PERSON_NAME_LENGTH ||
            updatedProfile.lastName.length > MAX_PERSON_NAME_LENGTH ||
            updatedProfile.title.length > MAX_STATUS_LENGTH
        ) {
            setMessage(`Names and username must be ${MAX_PERSON_NAME_LENGTH} characters or fewer and status must be ${MAX_STATUS_LENGTH} characters or fewer.`)
            return
        }
        if (updatedProfile.school.length > MAX_SCHOOL_LENGTH) {
            setMessage(`School must be ${MAX_SCHOOL_LENGTH} characters or fewer.`)
            return
        }

        try {
            saveProfile(updatedProfile)
            const savedValues = toFormValues(updatedProfile)
            setBaseline(savedValues)
            applyFormValues(savedValues)
            setMessage("Profile updated")
        } catch {
            setMessage("Your profile could not be saved. Check your browser storage and try again.")
        }
    }

    return (
        <section className="profile-page">
            <Link to="/profile" className="pv-back-link">Back to profile</Link>
            <h1 className="profile-page-title">Edit your profile</h1>
            <p className="profile-page-intro">Personalize how you appear to your connections.</p>
            <form className="profile-form" onSubmit={handleSubmit} noValidate>
                <p className="profile-required-note"><span className="required-mark" aria-hidden="true">*</span> Required field</p>
                <div className="profile-picture-preview">
                    {picture
                        ? <img src={picture} alt="Profile preview" />
                        : <FaUserCircle aria-hidden="true" />}
                </div>
                <label className="profile-field">
                    Profile picture
                    <input ref={pictureInputRef} type="file" accept="image/*" onChange={handlePictureChange} />
                    <span className="profile-field-hint">Image files up to 2 MB</span>
                </label>
                <label className="profile-field">
                    Resume
                    <input ref={resumeInputRef} type="file" accept="application/pdf,.pdf" onChange={handleResumeChange} />
                    <span className="profile-field-hint">PDF files up to 1 MB</span>
                    {resume && (
                        <span className="profile-resume">
                            Current resume: <a href={resume.data} download={resume.fileName}>{resume.fileName}</a>
                            <button type="button" onClick={() => setResume(null)}>Remove resume</button>
                        </span>
                    )}
                </label>
                <div className="profile-field">
                    <label htmlFor={FIELD_IDS.firstName}>
                        First name <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                        type="text"
                        value={firstName}
                        onChange={(event) => changeField("firstName", event.target.value, setFirstName)}
                        maxLength={MAX_PERSON_NAME_LENGTH}
                        {...fieldProps("firstName")}
                    />
                    {fieldError("firstName")}
                </div>
                <div className="profile-field">
                    <label htmlFor={FIELD_IDS.lastName}>
                        Last name <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                        type="text"
                        value={lastName}
                        onChange={(event) => changeField("lastName", event.target.value, setLastName)}
                        maxLength={MAX_PERSON_NAME_LENGTH}
                        {...fieldProps("lastName")}
                    />
                    {fieldError("lastName")}
                </div>
                <div className="profile-field">
                    <label htmlFor={FIELD_IDS.name}>
                        Username <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(event) => changeField("name", event.target.value, setName)}
                        maxLength={MAX_NAME_LENGTH}
                        {...fieldProps("name")}
                    />
                    <span className="profile-field-hint">
                        {name.length}/{MAX_NAME_LENGTH} characters. Shown as @{name || "username"}; use letters, numbers, _, -, and . only.
                    </span>
                    {fieldError("name")}
                </div>
                <div className="profile-field">
                    <label htmlFor={FIELD_IDS.title}>
                        Headline <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(event) => changeField("title", event.target.value, setTitle)}
                        placeholder="Full Stack Engineer at Company"
                        maxLength={MAX_STATUS_LENGTH}
                        {...fieldProps("title")}
                    />
                    <span className="profile-field-hint">
                        {title.length}/{MAX_STATUS_LENGTH} characters.
                    </span>
                    {fieldError("title")}
                </div>
                <label className="profile-field">
                    School
                    <input
                        type="text"
                        value={school}
                        onChange={(event) => setSchool(event.target.value)}
                        maxLength={MAX_SCHOOL_LENGTH}
                        placeholder="School or university"
                    />
                </label>
                <label className="profile-field">
                    Skills
                    <textarea
                        value={skills}
                        onChange={(event) => setSkills(event.target.value)}
                        placeholder={"Add one skill per line\nExample: Research"}
                        rows={4}
                    />
                    <span className="profile-field-hint">List one skill per line.</span>
                </label>
                <label className="profile-field">
                    Past experiences
                    <textarea
                        value={experiences}
                        onChange={(event) => setExperiences(event.target.value)}
                        placeholder={"Add one role or experience per line\nExample: Software Engineering Intern at Acme"}
                        rows={5}
                    />
                    <span className="profile-field-hint">List one role or experience per line.</span>
                </label>
                <div className="profile-form-footer">
                    <p className="profile-form-message" role="status">{message}</p>
                    <div className="profile-form-actions">
                        <button
                            className="profile-cancel-button"
                            type="button"
                            onClick={handleCancel}
                            disabled={!isDirty}
                        >
                            Cancel
                        </button>
                        <button className="profile-save-button" type="submit">Save changes</button>
                    </div>
                </div>
            </form>
            {blocker.state === "blocked" && (
                <DiscardChangesModal
                    onKeepEditing={() => blocker.reset()}
                    onDiscard={() => blocker.proceed()}
                />
            )}
        </section>
    )
}

function OwnProfile() {
    const { profile } = useProfile()
    const fullName = [profile.firstName, profile.lastName].map((part) => part.trim()).filter(Boolean).join(" ")

    return (
        <div className="pv-page">
            <ProfileView
                picture={profile.picture}
                name={fullName || profile.name}
                handle={profile.name}
                headline={profile.title}
                school={profile.school}
                skills={profile.skills}
                experiences={profile.experiences}
                actions={<Link to="/profile/edit" className="pv-button">Edit Profile</Link>}
            />
        </div>
    )
}

// /profile: your own profile, in the same layout other people see.
function ProfilePage() {
    return (
        <Layout>
            <OwnProfile />
        </Layout>
    )
}

// /profile/edit: the edit form (form logic unchanged).
export function ProfileEditPage() {
    return (
        <Layout>
            <ProfileForm />
        </Layout>
    )
}

export default ProfilePage
