import "./ConnectionsPage.css"

import { useState } from "react"
import Layout from "../components/Layout"
import { getApplications, withdrawApplication } from "../applicationsStore"

function ApplicationsPage() {
    const [applications, setApplications] = useState(() => getApplications())

    const withdraw = (jobKey: string, role: string) => {
        if (!window.confirm(`Withdraw your application for ${role}?`)) return
        withdrawApplication(jobKey)
        setApplications(getApplications())
    }

    return (
        <Layout>
            <h1 className="page-title">My Applications</h1>
            {applications.length === 0 && (
                <p className="page-title">You have not applied to any jobs yet.</p>
            )}
            <ul className="connections-display">
                {applications.map((application) => (
                    <li key={application.jobKey} className="application-row">
                        <div className="connection-info">
                            <p className="connection-name">{application.role} at {application.company}</p>
                            <p className="connection-title">
                                Applied {application.date} · Status: {application.status}
                            </p>
                        </div>
                        <button
                            type="button"
                            className="connection-cancel"
                            onClick={() => withdraw(application.jobKey, application.role)}
                        >
                            Withdraw
                        </button>
                    </li>
                ))}
            </ul>
        </Layout>
    )
}

export default ApplicationsPage
