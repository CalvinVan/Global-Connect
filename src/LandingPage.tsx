import "./LandingPage.css"

import { FaUserCircle } from "react-icons/fa"
import { BsChatText } from "react-icons/bs"
import { Link } from "react-router"
import Layout from "./components/Layout"
import { slugify } from "./peopleStore"
import { getTopConnections } from "./connectionsStore"

const connections = getTopConnections()

function LandingPage() {
    return (
        <Layout>
            <div className="dashboard">
                <header className="dashboard-hero">
                    <h1 className="dashboard-title-heading">Welcome to Global Connect</h1>
                    <p className="dashboard-subtitle">Find your next opportunity.</p>
                </header>
                <section className="dashboard-card" aria-labelledby="dashboard-connections-heading">
                    <h2 id="dashboard-connections-heading" className="dashboard-section-heading">
                        Your Top Connections
                    </h2>
                    <ul className="dashboard-connections">
                        {connections.map((connection) => (
                            <li key={connection.name} className="dashboard-row">
                                <FaUserCircle className="dashboard-avatar" aria-hidden="true" />
                                <div className="dashboard-info">
                                    <p className="dashboard-name">
                                        <Link to={`/people/${slugify(connection.name)}`} className="dashboard-profile-link">
                                            {connection.name}
                                        </Link>
                                    </p>
                                    <p className="dashboard-title">{connection.title}</p>
                                </div>
                                <Link
                                    to={`/messages?name=${encodeURIComponent(connection.name)}`}
                                    className="dashboard-message-link"
                                    aria-label={`Message ${connection.name}`}
                                    title={`Message ${connection.name}`}
                                >
                                    <BsChatText size={26} aria-hidden="true" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </Layout>
    )
}

export default LandingPage
