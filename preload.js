const { contextBridge, ipcRenderer } = require('electron')

// Expose a safe, typed API to the renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Send a message to the AI and get a response
  chat: (message) => ipcRenderer.invoke('ai-chat', message),

  // Move the Electron window by a delta in screen coordinates
  dragWindow: (delta) => ipcRenderer.send('drag-window', delta),

  // Clear the AI conversation history
  clearHistory: () => ipcRenderer.invoke('clear-history')
})
