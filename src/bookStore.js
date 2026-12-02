import { create } from 'zustand'
import api from './api'

// ZUSTAND: global state ng mga libro, shared ng Home, Books at Admin para isang fetch lang ang logic
// may loading din para makapag-skeleton habang hinihintay yung data
export const useBooks = create((set) => ({
  books: [],
  loading: true,
  fetchBooks: async () => {
    try {
      const { data } = await api.get('/rest/v1/books', { params: { select: '*', order: 'title' } })
      set({ books: data })
    } finally {
      set({ loading: false })
    }
  },
}))
