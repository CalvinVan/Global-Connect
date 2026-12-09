import "./ConnectionsPage.css"

import { FaUserCircle } from "react-icons/fa"
import { BsChatText } from "react-icons/bs"
import { Link } from "react-router"
import { useState } from "react"
import Layout from "../components/Layout"
import { cancelConnection, getAddedConnections, getAllConnections } from "../connectionsStore"
import { slugify } from "../peopleStore"

function ConnectionsPage() {
    const [connections] = useState(() => getAllConnections())
    const [pending, setPending] = useState(() => getAddedConnections())

    const cancelRequest = (name: string) => {
        cancelConnection(name)
        setPending(getAddedConnections())
    }

    return (
            <Layout>
                <h1 className="page-title">Connections</h1>   
                {/* Mapping logic to map out all the names from the connections list about */}
                <ul className="connections-display">
                    {connections.map((connection) =>(
                        <li key={connection.name} className="connection-row">
                            <FaUserCircle size={48} color="var(--icon-muted)" aria-hidden="true" />
                            <div className="connection-info">
                                <p className="connection-name">
                                    <Link to={`/people/${slugify(connection.name)}`} className="connection-profile-link">
                                        {connection.name}
                                    </Link>
                                </p>
                                <p className="connection-title">{connection.title}</p>
                            </div>
                            <Link
                                to={`/messages?name=${encodeURIComponent(connection.name)}`}
                                className="connection-message-link message-button"
                                aria-label={`Message ${connection.name}`}
                                title={`Message ${connection.name}`}
                            >
                                <BsChatText size={26} aria-hidden="true" />
                            </Link>
                        </li>
                        ))} 
                </ul>
                {pending.length > 0 && (
                    <>
                        <h2 className="page-title">Pending</h2>
                        <ul className="connections-display">
                            {pending.map((connection) => (
                                <li key={connection.name} className="connection-row">
                                    <FaUserCircle size={48} color="var(--icon-muted)" aria-hidden="true" />
                                    <div className="connection-info">
                                        <p className="connection-name">
                                            <Link to={`/people/${slugify(connection.name)}`} className="connection-profile-link">
                                                {connection.name}
                                            </Link>
                                        </p>
                                        <p className="connection-title">{connection.title}</p>
                                    </div>
                                    <button
                                        type="button"
                                        className="connection-cancel"
                                        onClick={() => cancelRequest(connection.name)}
                                    >
                                        Cancel Request
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </Layout>

    )
}

export default ConnectionsPage