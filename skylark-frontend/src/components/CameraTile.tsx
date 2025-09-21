import React, { useEffect, useRef } from 'react'
import Hls from 'hls.js'

export default function CameraTile({ cam, onStart, onStop }: any) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const hlsRef = useRef<Hls | null>(null)

  // Mediamtx exposes HLS at http://<host>:8888/live/cam-<id>.m3u8
  const hlsUrl = `http://localhost:8888/live/cam-${cam.id}.m3u8`

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    // If browser supports HLS natively (Safari), set src direct
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = hlsUrl
      return
    }
    // else use hls.js
    if (Hls.isSupported()) {
      const hls = new Hls()
      hlsRef.current = hls
      hls.loadSource(hlsUrl)
      hls.attachMedia(video)
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        // try to autoplay
        // video.play().catch(()=>{})
      })
      return () => { hls.destroy() }
    }
  }, [cam.id])

  return (
    <div className="card">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <strong>{cam.name}</strong><div className="small">{cam.location}</div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div className="small">FPS: {cam.fps}</div>
        </div>
      </div>

      <div className="video-wrap" style={{ marginTop:8 }}>
        <video ref={videoRef} controls playsInline muted></video>
      </div>

      <div className="controls">
        <button onClick={() => onStart(cam.id)}>Start</button>
        <button className="secondary" onClick={() => onStop(cam.id)}>Stop</button>
      </div>

      <div className="alert-list">
        <div className="small">Alerts: (coming from backend via WebSocket)</div>
        {/* Alerts UI - backend required to fetch alerts; implement when backend ready */}
      </div>
    </div>
  )
}
