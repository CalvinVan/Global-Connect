import { Link, useParams } from "react-router"
import Layout from "../components/Layout"
import ProfileView from "../components/ProfileView"
import { getPersonBySlug } from "../peopleStore"

function PersonProfilePage() {
    const { slug = "" } = useParams()
    const person = getPersonBySlug(slug)

    return (
        <Layout>
            <div className="pv-page">
                {person ? (
                    <ProfileView
                        picture={person.picture}
                        name={person.name}
                        headline={person.headline}
                        school={person.school}
                        skills={person.skills}
                        experiences={person.experiences}
                        // Connect / Message actions arrive in a later story.
                        actions={undefined}
                    />
                ) : (
                    <section className="pv-not-found">
                        <h1>Profile not found</h1>
                        <p>This person isn't in Global Connect, or the link is incorrect.</p>
                        <Link to="/connections" className="pv-button">Go to your connections</Link>
                    </section>
                )}
            </div>
        </Layout>
    )
}

export default PersonProfilePage
