export type Application = {
    jobKey: string
    company: string
    role: string
    resumeName: string
    referral: string
    date: string
    status: string
}

const STORAGE_KEY = 'global-connect-applications'

export function getApplications(): Application[] {
    try {
        const saved = sessionStorage.getItem(STORAGE_KEY)
        if (!saved) return []
        return JSON.parse(saved)
    } catch {
        return []
    }
}

export function addApplication(application: Application): void {
    const existing = getApplications()
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, application]))
}

export function withdrawApplication(jobKey: string): void {
    const remaining = getApplications().filter((a) => a.jobKey !== jobKey)
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(remaining))
}

export function isApplied(jobKey: string): boolean {
    return getApplications().some((a) => a.jobKey === jobKey)
}
