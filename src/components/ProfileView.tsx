import type { ReactNode } from "react"
import { FaGraduationCap, FaUserCircle } from "react-icons/fa"
import "./ProfileView.css"

export type ProfileViewProps = {
    picture?: string
    name: string
    handle?: string
    headline?: string
    school?: string
    skills: string[]
    experiences: string[]
    actions?: ReactNode
}

function ProfileView({ picture, name, handle, headline, school, skills, experiences, actions }: ProfileViewProps) {
    const trimmedHeadline = headline?.trim()
    const trimmedSchool = school?.trim()
    const trimmedHandle = handle?.trim()
    const visibleSkills = skills.map((skill) => skill.trim()).filter(Boolean)
    const visibleExperiences = experiences.map((experience) => experience.trim()).filter(Boolean)

    return (
        <article className="pv" aria-labelledby="pv-name">
            <div className="pv-band" aria-hidden="true" />
            <header className="pv-header">
                <div className="pv-photo">
                    {picture
                        ? <img src={picture} alt={`Profile photo of ${name}`} />
                        : <FaUserCircle aria-hidden="true" />}
                </div>
                <div className="pv-identity">
                    <h1 id="pv-name" className="pv-name">{name}</h1>
                    {trimmedHandle && <p className="pv-handle">@{trimmedHandle}</p>}
                    {trimmedHeadline && <p className="pv-headline">{trimmedHeadline}</p>}
                    {trimmedSchool && (
                        <p className="pv-school">
                            <FaGraduationCap aria-hidden="true" />
                            <span>{trimmedSchool}</span>
                        </p>
                    )}
                </div>
                {actions && <div className="pv-actions">{actions}</div>}
            </header>

            {visibleSkills.length > 0 && (
                <section className="pv-section" aria-labelledby="pv-skills-heading">
                    <h2 id="pv-skills-heading" className="pv-section-heading">Skills</h2>
                    <ul className="pv-skills">
                        {visibleSkills.map((skill, index) => (
                            <li key={`${skill}-${index}`} className="pv-skill">{skill}</li>
                        ))}
                    </ul>
                </section>
            )}

            {visibleExperiences.length > 0 && (
                <section className="pv-section" aria-labelledby="pv-experience-heading">
                    <h2 id="pv-experience-heading" className="pv-section-heading">Experience</h2>
                    <ul className="pv-experiences">
                        {visibleExperiences.map((experience, index) => (
                            <li key={`${experience}-${index}`} className="pv-experience">{experience}</li>
                        ))}
                    </ul>
                </section>
            )}
        </article>
    )
}

export default ProfileView
