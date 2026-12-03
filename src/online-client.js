const ROOM_CODE = /^[A-Z0-9-]{4,12}$/

/** Thin WebSocket transport for the online lobby. The game remains offline until a server URL is configured. */
export class OnlineClient extends EventTarget {
  constructor(endpoint = '') {
    super()
    this.endpoint = endpoint
    this.socket = null
    this.status = 'offline'
  }

  setEndpoint(endpoint) {
    this.endpoint = String(endpoint || '').trim()
    this.emitStatus(this.endpoint ? 'ready' : 'offline')
  }

  emitStatus(status, detail = '') {
    this.status = status
    this.dispatchEvent(new CustomEvent('status', { detail: { status, message: detail } }))
  }

  async connect(endpoint = this.endpoint) {
    if (!endpoint) throw new Error('ONLINE_ENDPOINT_MISSING')
    if (this.socket?.readyState === WebSocket.OPEN) return this
    if (this.socket?.readyState === WebSocket.CONNECTING) {
      return new Promise((resolve, reject) => {
        this.addEventListener('status', (event) => {
          if (event.detail.status === 'connected') resolve(this)
          if (event.detail.status === 'error') reject(new Error(event.detail.message || 'ONLINE_CONNECT_FAILED'))
        }, { once: true })
      })
    }

    this.endpoint = endpoint
    this.emitStatus('connecting')
    const socket = new WebSocket(endpoint)
    this.socket = socket

    return new Promise((resolve, reject) => {
      let settled = false
      socket.addEventListener('open', () => {
        if (this.socket !== socket) return
        settled = true
        this.emitStatus('connected')
        resolve(this)
      })
      socket.addEventListener('message', (event) => {
        let message
        try { message = JSON.parse(event.data) } catch { return }
        this.dispatchEvent(new CustomEvent('message', { detail: message }))
      })
      socket.addEventListener('error', () => {
        this.emitStatus('error', 'اتصال به سرور آنلاین برقرار نشد')
        if (!settled) reject(new Error('ONLINE_CONNECT_FAILED'))
      })
      socket.addEventListener('close', () => {
        if (this.socket === socket) this.socket = null
        this.emitStatus('offline', 'اتصال آنلاین قطع شد')
        if (!settled) reject(new Error('ONLINE_CONNECT_CLOSED'))
      })
    })
  }

  send(type, payload = {}) {
    if (this.socket?.readyState !== WebSocket.OPEN) return false
    this.socket.send(JSON.stringify({ type, ...payload }))
    return true
  }

  quickMatch(heroId) {
    return this.send('queue:join', { heroId })
  }

  cancelMatchmaking() {
    return this.send('queue:leave')
  }

  createRoom(heroId) {
    return this.send('room:create', { heroId })
  }

  joinRoom(code, heroId) {
    const roomCode = String(code || '').trim().toUpperCase()
    if (!ROOM_CODE.test(roomCode)) throw new Error('ROOM_CODE_INVALID')
    return this.send('room:join', { roomCode, heroId })
  }

  leaveRoom() {
    return this.send('room:leave')
  }

  submitAction(action) {
    return this.send('match:action', { action })
  }

  disconnect() {
    this.socket?.close(1000, 'player left')
    this.socket = null
    this.emitStatus(this.endpoint ? 'ready' : 'offline')
  }
}
