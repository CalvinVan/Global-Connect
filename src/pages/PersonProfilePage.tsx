import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import Layout from "../components/Layout"
import ProfileView from "../components/ProfileView"
import AddConnectionModal from "../components/AddConnectionModal"
import { addConnection, isConnected, isPending } from "../connectionsStore"
import { appendMessage, type MessageAttachment } from "../messagesStore"
import { getPersonBySlug } from "../peopleStore"

function PersonProfilePage() {
    const { slug = "" } = useParams()
    const person = getPersonBySlug(slug)

    const [, setRevision] = useState(0)
    const [modalOpen, setModalOpen] = useState(false)
    const [toast, setToast] = useState("")

    useEffect(() => {
        if (!toast) return
        const timer = setTimeout(() => setToast(""), 3000)
        return () => clearTimeout(timer)
    }, [toast])

    // Same workflow as the Connect button on the search page.
    const sendConnectionRequest = (text: string, attachments: MessageAttachment[]) => {
        if (!person) return
        appendMessage(person.name, "me", text, [], attachments)
        addConnection({ name: person.name, title: person.headline })
        setRevision((n) => n + 1)
    }

    const closeConnectionModal = () => {
        if (person && isPending(person.name)) {
            setToast(`Connection request sent to ${person.name}`)
        }
        setModalOpen(false)
    }

    let actions = null
    if (person) {
        if (isConnected(person.name)) {
            actions = (
                <Link to={`/messages?name=${encodeURIComponent(person.name)}`} className="pv-button">
                    Message
                </Link>
            )
        } else {
            const pending = isPending(person.name)
            actions = (
                <button
                    type="button"
                    className="pv-button"
                    disabled={pending}
                    onClick={() => setModalOpen(true)}
                >
                    {pending ? "Request Pending" : "Connect"}
                </button>
            )
        }
    }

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
                        actions={actions}
                    />
                ) : (
                    <section className="pv-not-found">
                        <h1>Profile not found</h1>
                        <p>This person isn't in Global Connect, or the link is incorrect.</p>
                        <Link to="/connections" className="pv-button">Go to your connections</Link>
                    </section>
                )}
            </div>

            {toast && <p className="pv-toast" role="status">{toast}</p>}

            {person && modalOpen && (
                <AddConnectionModal
                    name={person.name}
                    onSend={sendConnectionRequest}
                    onClose={closeConnectionModal}
                />
            )}
        </Layout>
    )
}

export default PersonProfilePage
