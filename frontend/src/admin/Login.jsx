import { useState } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/rmt-logo.png'
import { API_URL, api, saveSession } from './api.js'

export default function Login({ onLogin, notice }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const session = await api('/api/auth/login', { method: 'POST', body: { username, password } })
      saveSession(session)
      onLogin(session)
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Cannot reach the server.' : err.message)
      setPassword('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="adm-login-wrap">
      <form className="adm-login" onSubmit={submit}>
        <img src={logo} alt="RMT Logistics Services" className="adm-login-logo" />
        <h1>Admin login</h1>
        {notice && <p className="adm-note">{notice}</p>}
        {!API_URL && <p className="adm-error">VITE_API_URL is not set, so the admin cannot reach the backend.</p>}
        <label>
          Username
          <input autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} autoFocus />
        </label>
        <label>
          Password
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <button className="adm-btn adm-btn-primary" type="submit" disabled={busy || !API_URL}>
          {busy ? 'Logging in...' : 'Log in'}
        </button>
        <Link to="/" className="adm-back">Back to website</Link>
      </form>
    </div>
  )
}
