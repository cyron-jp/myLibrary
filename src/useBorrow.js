import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { errMsg } from './api'
import { useAuth } from './authStore'

// HOOKS: sariling hook para iisa lang ang borrow logic, gamit ng Home at Books
export default function useBorrow() {
  const { token, user } = useAuth()
  const go = useNavigate()
  const [msg, setMsg] = useState('')

  const borrow = async (id) => {
    if (!token) return go('/login')
    try {
      // AXIOS: nagpapadala ng borrow request. Dito rin chine-check ng database kung may available pa
      await api.post('/rest/v1/loans', { book_id: id })
      setMsg('Request sent. The librarian will review it, check My Loans for updates.')
    } catch (e) { setMsg(errMsg(e)) }
  }
  // admin hindi pwede mag-borrow, kaya walang button para sa kanya
  return { msg, setMsg, borrow: user?.role === 'admin' ? undefined : borrow }
}
