// api.ts

// ✅ Load environment variables with fallback defaults
const API = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';
const WS = import.meta.env.VITE_WS_URL ?? 'ws://localhost:4000';

/**
 * Logs in a user and returns a token or an error message.
 */
export async function login(username: string, password: string) {
  try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    if (!res.ok) return { error: 'Login failed' };
    return await res.json();
  } catch (e) {
    return { error: 'Backend unreachable' };
  }
}

/**
 * Builds authorization headers from the stored JWT token.
 */
export function getAuthHeader(): HeadersInit {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Fetches the list of cameras.
 * Returns mock data if the backend is unavailable.
 */
export async function listCameras() {
  try {
    const res = await fetch(`${API}/cameras`, {
      headers: getAuthHeader()
    });

    if (!res.ok) throw new Error('Failed to fetch cameras');
    return await res.json();
  } catch (e) {
    // ✅ Mock fallback data
    return [
      {
        id: 1,
        name: 'Mock Camera 1',
        rtspUrl: '',
        location: 'Lab',
        enabled: true,
        detectionEnabled: true,
        fps: 10
      },
      {
        id: 2,
        name: 'Mock Camera 2',
        rtspUrl: '',
        location: 'Lobby',
        enabled: true,
        detectionEnabled: true,
        fps: 6
      }
    ];
  }
}

/**
 * Creates a new camera (with mock fallback).
 */
export async function createCamera(data: any) {
  try {
    const res = await fetch(`${API}/cameras`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (!res.ok) throw new Error('Failed to create camera');
    return await res.json();
  } catch (e) {
    // ✅ Mock fallback camera with random ID
    return { id: Math.floor(Math.random() * 10000), ...data };
  }
}

/**
 * Sends request to start camera stream.
 */
export async function startCamera(id: number) {
  try {
    await fetch(`${API}/cameras/${id}/start`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
        'Content-Type': 'application/json'
      }
    });
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Sends request to stop camera stream.
 */
export async function stopCamera(id: number) {
  try {
    await fetch(`${API}/cameras/${id}/stop`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
        'Content-Type': 'application/json'
      }
    });
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Returns the WebSocket URL (with fallback).
 */
export function wsUrl(): string {
  return WS;
}
