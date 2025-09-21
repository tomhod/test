import React, { useState } from 'react'
import { login } from '../api'

export default function Login() {
  const [username, setUsername] = useState('test')
  const [password, setPassword] = useState('password123')
  const [loading, setLoading] = useState(false)

  async function submit(e:any) {
    e.preventDefault()
    setLoading(true)
    const res:any = await login(username, password)
    setLoading(false)
    if (res.token) {
      localStorage.setItem('token', res.token)
      window.location.reload()
    } else {
      alert(res.error || 'login failed')
    }
  }

  return (
    <div style={{ display:'flex', height:'100vh', alignItems:'center', justifyContent:'center' }}>
      <div className="card" style={{ width:360 }}>
        <h2>Sign in</h2>
        <form onSubmit={submit}>
          <div style={{ marginBottom:8 }}>
            <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
          </div>
          <div style={{ marginBottom:8 }}>
            <input placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} type="password" />
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <button type="submit">{loading ? 'Signing in...' : 'Sign in'}</button>
            <small className="small">Use demo user or backend credentials</small>
          </div>
        </form>
      </div>
    </div>
  )
}
