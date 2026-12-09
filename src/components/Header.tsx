import {MdSearch, MdOutlineHome, MdArrowBack, MdPeopleOutline} from 'react-icons/md'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'

function Header() {
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const [searchParams] = useSearchParams()
    const [query, setQuery] = useState<string>(() => (pathname === '/search' ? searchParams.get('q') ?? '' : ''))
    const alwaysHome = pathname.startsWith('/profile') || pathname === '/settings'

    function handleBack() {
        if (alwaysHome) navigate('/landing')
        else navigate(-1)
    }
    const showBack = pathname !== '/landing'

    function handleSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmed = query.trim()
        // a blank search lists everyone, so it still navigates
        const target = trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search'
        // searching again from the results page replaces that entry, so Back
        // returns to the page you came from instead of stepping through old searches
        navigate(target, { replace: pathname === '/search' })
    }

    return(
        <header className="header">
            {showBack && (
                <button type="button" className="back-button" onClick={handleBack} aria-label="Go back">
                    <MdArrowBack size={28} />
                </button>
            )}
            <form className="search-bar" onSubmit={handleSearch}>
                <input
                    type="text"
                    placeholder="Search recruiters and jobs"
                    aria-label="Search recruiters and jobs"
                    autoComplete="off"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
                <button type="submit" className="search-button" aria-label="Search">
                    <MdSearch size={20} />
                </button>
            </form>

            <nav className="header-icons" aria-label="Primary">
                <Link to="/landing" className="home-link" aria-label="Home" title="Home">
                    <MdOutlineHome size={32} />
                </Link>
                <Link
                    to="/connections"
                    className="home-link"
                    aria-label="Connections"
                    title="Connections"
                    aria-current={pathname === '/connections' ? 'page' : undefined}
                >
                    <MdPeopleOutline size={30} aria-hidden="true" />
                </Link>
            </nav>
        </header>
    )
}

export default Header