import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store'
import AuthPage from './components/AuthPage'
import ChatPage from './components/ChatPage'
import './index.css'

const Protected = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

const Public = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  return !isAuthenticated ? children : <Navigate to="/chat" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Public><AuthPage /></Public>} />
        <Route path="/chat"  element={<Protected><ChatPage /></Protected>} />
        <Route path="*"      element={<Navigate to="/chat" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
