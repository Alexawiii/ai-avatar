import React, { useState, useRef, useCallback, useEffect } from 'react'
import Avatar from './components/Avatar.jsx'
import ChatBubble from './components/ChatBubble.jsx'

export default function App() {
  // avatar states: 'idle' | 'thinking' | 'talking'
  const [avatarState, setAvatarState] = useState('idle')
  const [chatOpen, setChatOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [bubble, setBubble] = useState({ visible: false, text: '', isError: false })

  const inputRef = useRef(null)
  const isDragging = useRef(false)
  const lastPos = useRef({ x: 0, y: 0 })
  const dragMoved = useRef(false) // distinguish drag from click
  const bubbleTimer = useRef(null)

  // Focus input when chat opens
  useEffect(() => {
    if (chatOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [chatOpen])

  // ─── Dragging ──────────────────────────────────────────────────────────────
  const onMouseDown = useCallback((e) => {
    // Don't hijack input/button interactions
    if (e.target.closest('.chat-panel')) return
    isDragging.current = true
    dragMoved.current = false
    lastPos.current = { x: e.screenX, y: e.screenY }
    e.preventDefault()
  }, [])

  const onMouseMove = useCallback((e) => {
    if (!isDragging.current) return
    const deltaX = e.screenX - lastPos.current.x
    const deltaY = e.screenY - lastPos.current.y
    if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
      dragMoved.current = true
    }
    lastPos.current = { x: e.screenX, y: e.screenY }
    window.electronAPI?.dragWindow({ deltaX, deltaY })
  }, [])

  const onMouseUp = useCallback(() => {
    isDragging.current = false
  }, [])

  // ─── Avatar click — toggle chat (only if not dragging) ────────────────────
  const onAvatarClick = useCallback(() => {
    if (dragMoved.current) return
    setChatOpen((o) => !o)
  }, [])

  // ─── Show speech bubble ───────────────────────────────────────────────────
  const showBubble = useCallback((text, isError = false) => {
    clearTimeout(bubbleTimer.current)
    setBubble({ visible: true, text, isError })

    // Auto-hide after reading time (min 4s, max 12s)
    const readTime = Math.min(Math.max(text.length * 55, 4000), 12000)
    bubbleTimer.current = setTimeout(() => {
      setBubble((b) => ({ ...b, visible: false }))
    }, readTime)
  }, [])

  // ─── Send message ─────────────────────────────────────────────────────────
  const sendMessage = useCallback(async () => {
    const text = message.trim()
    if (!text || avatarState === 'thinking') return

    setMessage('')
    setAvatarState('thinking')
    setBubble((b) => ({ ...b, visible: false }))

    const result = await window.electronAPI?.chat(text)

    if (result?.success) {
      setAvatarState('talking')
      showBubble(result.text, false)

      // Return to idle after the bubble is shown
      const readTime = Math.min(Math.max(result.text.length * 55, 4000), 12000)
      setTimeout(() => setAvatarState('idle'), readTime)
    } else {
      setAvatarState('idle')
      showBubble(result?.error ?? 'Something went wrong.', true)
    }
  }, [message, avatarState, showBubble])

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') sendMessage()
      if (e.key === 'Escape') setChatOpen(false)
    },
    [sendMessage]
  )

  const clearHistory = useCallback(async () => {
    await window.electronAPI?.clearHistory()
    showBubble('Memory cleared! Fresh start.', false)
  }, [showBubble])

  return (
    <div
      className="app-root"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
    >
      {/* Speech bubble above the avatar */}
      <ChatBubble
        text={bubble.text}
        visible={bubble.visible}
        isError={bubble.isError}
        onClose={() => setBubble((b) => ({ ...b, visible: false }))}
      />

      {/* Avatar — clickable to toggle chat */}
      <div className="avatar-wrapper" onClick={onAvatarClick}>
        <Avatar state={avatarState} />
      </div>

      {/* Chat input panel */}
      {chatOpen && (
        <div className="chat-panel" onMouseDown={(e) => e.stopPropagation()}>
          <div className="chat-row">
            <input
              ref={inputRef}
              className="chat-input"
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Ask Aria anything…"
              disabled={avatarState === 'thinking'}
            />
            <button
              className="send-btn"
              onClick={sendMessage}
              disabled={avatarState === 'thinking' || !message.trim()}
              title="Send (Enter)"
            >
              {avatarState === 'thinking' ? '…' : '→'}
            </button>
          </div>
          <div className="chat-actions">
            <button className="action-link" onClick={clearHistory}>
              clear memory
            </button>
            <span className="hint-text">Ctrl+Shift+A to hide</span>
          </div>
        </div>
      )}
    </div>
  )
}
