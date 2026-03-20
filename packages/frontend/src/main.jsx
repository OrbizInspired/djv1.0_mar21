import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// 🎨 Styles - The ONLY place global CSS is imported
import '@/index.css' 

// 🚀 App Shell
import App from '@/App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)