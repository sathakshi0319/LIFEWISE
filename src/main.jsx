import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import ProgressProvider from './context/ProgressProvider.jsx'
import { applyStoredTextSize } from './hooks/useTextSize.js'
import './styles/global.css'
import './styles/pages.css'
import './styles/games.css'
import './styles/lifeskills.css'
import './styles/communication.css'

applyStoredTextSize()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ProgressProvider>
        <App />
      </ProgressProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
