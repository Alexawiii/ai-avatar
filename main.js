const { app, BrowserWindow, globalShortcut, ipcMain, screen } = require('electron')
const path = require('path')
const Anthropic = require('@anthropic-ai/sdk')

const isDev = process.env.NODE_ENV === 'development'

// Initialize Anthropic client — set ANTHROPIC_API_KEY in your environment
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
})

let mainWindow
const conversationHistory = []

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize

  mainWindow = new BrowserWindow({
    width: 220,
    height: 290,
    // Position bottom-right by default
    x: width - 240,
    y: height - 310,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: false,
    resizable: false,
    hasShadow: false,
    // Ensure it shows on all virtual desktops
    visibleOnAllWorkspaces: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    // Open DevTools in a separate window (optional, comment out when not needed)
    // mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(() => {
  createWindow()

  // Global hotkey: Ctrl+Shift+A to show/hide the avatar
  globalShortcut.register('Ctrl+Shift+A', () => {
    if (!mainWindow) return
    if (mainWindow.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// ─── IPC Handlers ────────────────────────────────────────────────────────────

// AI chat handler — maintains conversation history for context
ipcMain.handle('ai-chat', async (_event, userMessage) => {
  try {
    conversationHistory.push({ role: 'user', content: userMessage })

    // Keep history to last 10 messages to avoid token overflow
    const recentHistory = conversationHistory.slice(-10)

    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 256,
      system:
        'You are a cheerful floating AI assistant named Aria. ' +
        'You live on the user\'s desktop and help with quick questions. ' +
        'Be warm, concise, and friendly. Keep responses under 2 sentences unless the user asks for detail.',
      messages: recentHistory
    })

    const replyText = response.content[0].text
    conversationHistory.push({ role: 'assistant', content: replyText })

    return { success: true, text: replyText }
  } catch (error) {
    return { success: false, error: error.message }
  }
})

// Window drag — renderer sends screen-coordinate deltas, main moves the window
ipcMain.on('drag-window', (_event, { deltaX, deltaY }) => {
  if (!mainWindow) return
  const [x, y] = mainWindow.getPosition()
  mainWindow.setPosition(x + Math.round(deltaX), y + Math.round(deltaY))
})

// Clear conversation history
ipcMain.handle('clear-history', () => {
  conversationHistory.length = 0
  return { success: true }
})
