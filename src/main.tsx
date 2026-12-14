import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { blockZoom } from './app/no-zoom'
import './styles/global.css'

const root = document.getElementById('root')
if (!root) {
  throw new Error('Không tìm thấy phần tử #root trong index.html')
}

blockZoom()

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
