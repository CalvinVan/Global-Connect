import "./LoginPage.css"

import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import { BsGlobe } from "react-icons/bs"
import { MdVisibility, MdVisibilityOff } from "react-icons/md"

const EMAIL_PATTERN = /^[^\s@]+@(?:[^\s@.]+\.)+[^\s@.]+$/
const EMAIL_ERROR = "Enter a valid email address"

function LoginPage() {
    const navigate = useNavigate()
    const [email, setEmail] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const [message, setMessage] = useState<string>('')
    const [emailError, setEmailError] = useState<string>('')

    function validateEmail(value: string) {
        const trimmedEmail = value.trim()
        const isValid = !trimmedEmail || EMAIL_PATTERN.test(trimmedEmail)
        setEmailError(isValid ? '' : EMAIL_ERROR)
        return isValid
    }

    function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmedEmail = email.trim()
        setEmail(trimmedEmail)

        if (trimmedEmail && !validateEmail(trimmedEmail)) {
            setMessage('')
            return
        }

        if (!trimmedEmail || !password) {
            setEmailError('')
            setMessage("Enter your email and password to log in.")
            return
        }

        // TODO: replace with a real authentication request once the backend exists
        setEmailError('')
        setMessage('')
        navigate('/landing')
    }

    return (
        // login is shown before the user has a profile, so it does not use Layout (no sidebar/header)
        <div className="login-page">
            <div className="login-brand">
                <BsGlobe size={40} aria-hidden="true" />
                <h1 className="login-brand-name">Global-Connect</h1>
            </div>

            <form className="login-form" onSubmit={handleLogin} noValidate>
                <h2 className="login-title">Log in</h2>
                <p className="login-intro">Welcome back. Log in to see your connections.</p>

                <div className="login-field">
                    <label htmlFor="login-email">Email</label>
                    <input
                        id="login-email"
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => {
                            const value = event.target.value
                            setEmail(value)
                            if (emailError && validateEmail(value)) {
                                setEmailError('')
                            }
                        }}
                        onBlur={(event) => {
                            const trimmedEmail = event.currentTarget.value.trim()
                            setEmail(trimmedEmail)
                            validateEmail(trimmedEmail)
                        }}
                        aria-invalid={Boolean(emailError)}
                        aria-describedby={emailError ? "login-email-error" : undefined}
                    />
                    {emailError && (
                        <p id="login-email-error" className="login-email-error" role="alert">
                            {emailError}
                        </p>
                    )}
                </div>

                <label className="login-field">
                    Password
                    <div className="login-password">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                        <button
                            type="button"
                            className="login-password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? <MdVisibilityOff size={22} /> : <MdVisibility size={22} />}
                        </button>
                    </div>
                </label>

                {message && (
                    <p className="login-message" role="alert">{message}</p>
                )}

                <button type="submit" className="login-button">Log in</button>

                <p className="login-footer">
                    New to Global-Connect? <Link to="/signup" className="login-link">Create an account</Link>
                </p>
            </form>
        </div>
    )
}

export default LoginPage
