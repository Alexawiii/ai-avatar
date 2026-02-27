import React from 'react'

/**
 * Speech bubble that appears above the avatar.
 * Fades in/out via CSS class toggle.
 */
export default function ChatBubble({ text, visible, isError, onClose }) {
  if (!text) return null

  return (
    <div className={`chat-bubble ${visible ? 'visible' : ''} ${isError ? 'error' : ''}`}>
      <button className="bubble-close" onClick={onClose} title="Dismiss">
        ×
      </button>
      <p className="bubble-text">{text}</p>
      {/* The little tail pointing down toward the avatar */}
      <div className="bubble-tail" />
    </div>
  )
}
