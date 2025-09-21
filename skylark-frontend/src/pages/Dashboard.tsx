import React, { useEffect, useState } from 'react'
import CameraTile from '../components/CameraTile'
import { listCameras, createCamera, startCamera, stopCamera, wsUrl } from '../api'

export default function Dashboard() {
  const [cameras, setCameras] = useState<any[]>([])
  const [name, setName] = useState('')
  const [rtsp, setRtsp] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchList()
    // connect to websocket for realtime alerts; safe-guard if ws not available
    try {
      const ws = new WebSocket(wsUrl())
      ws.onopen = () => console.log('WS open')
      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data)
        if (msg.type === 'alert') {
          // alert arrived - you could show toast; here we re-fetch per-camera alerts or cameras
          console.log('alert', msg.payload)
        }
      }
      ws.onclose = () => console.log('WS closed')
      return () => ws.close()
    } catch (e) { /* ignore */ }
  }, [])

  async function fetchList() {
    const items = await listCameras()
    setCameras(items)
  }

  async function onAdd(e:any) {
    e.preventDefault()
    setLoading(true)
    const cam = await createCamera({ name, rtspUrl: rtsp, location: '', fps: 10, detectionEnabled: true })
    setName(''); setRtsp('')
    // if backend returned full record we can refetch; otherwise push mock
    await fetchList()
    setLoading(false)
  }

  async function onStart(id:number) { await startCamera(id); fetchList() }
  async function onStop(id:number) { await stopCamera(id); fetchList() }

  return (
    <div className="container">
      <div className="header">
        <div>
          <h1>Skylark Dashboard</h1>
          <div className="small">Responsive grid of camera tiles — demo frontend</div>
        </div>
        <div>
          <button onClick={()=>{ localStorage.removeItem('token'); window.location.reload() }} className="secondary">Sign out</button>
        </div>
      </div>

      <div style={{ marginBottom: 12 }} className="card">
        <form className="inline" onSubmit={onAdd}>
          <input placeholder="Camera name" value={name} onChange={e=>setName(e.target.value)} />
          <input placeholder="RTSP URL (optional for demo)" style={{ width:360 }} value={rtsp} onChange={e=>setRtsp(e.target.value)} />
          <button type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add camera'}</button>
        </form>
      </div>

      <div className="grid">
        {cameras.map(cam => (
          <CameraTile key={cam.id} cam={cam} onStart={onStart} onStop={onStop} />
        ))}
      </div>
    </div>
  )
}
