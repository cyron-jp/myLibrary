import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './authStore'
import { getProfile } from './api'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Books from './pages/Books'
import MyLoans from './pages/MyLoans'
import Login from './pages/Login'
import Reset from './pages/Reset'
import Admin from './pages/Admin'

// REACT ROUTER: bantay ng mga protected na page. Walang token = login, mali ang role = balik sa home
const Guard = ({ role, children }) => {
  const { token, user } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (!user) return <p className="p-10 text-center text-ink/60">Loading...</p>
  return user.role === role ? children : <Navigate to="/" replace />
}

export default function App() {
  const { token, setUser, logout } = useAuth()

  // HOOKS (useEffect): tuwing may token, kinukuha ulit sa database yung role para sure na hindi napeke sa browser
  useEffect(() => {
    if (token) getProfile().then(setUser).catch(logout)
  }, [token])

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        {/* REACT ROUTER: lahat ng pages ng system nandito */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/books" element={<Books />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset" element={<Reset />} />
          <Route path="/loans" element={<Guard role="customer"><MyLoans /></Guard>} />
          <Route path="/admin" element={<Guard role="admin"><Admin /></Guard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-sand py-6 text-center text-xs text-ink/50">
        <span className="font-serif font-bold text-cocoa">MyLibrary</span> · Search, borrow, and return books · DCIT 26 Final Laboratory
      </footer>
    </div>
  )
}
