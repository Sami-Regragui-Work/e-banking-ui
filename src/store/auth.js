import { defineStore } from 'pinia'

function storedUser() {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    localStorage.removeItem('user')
    return null
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({ token: localStorage.getItem('token'), user: storedUser() }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    displayName: (state) =>
      state.user ? `${state.user.first_name ?? ''} ${state.user.last_name ?? ''}`.trim() || state.user.username : '',
  },
  actions: {
    setAuthData(token, user = null) {
      this.token = token
      this.user = user
      localStorage.setItem('token', token)
      if (user) localStorage.setItem('user', JSON.stringify(user))
    },
    setUser(user) {
      this.user = user
      if (user) localStorage.setItem('user', JSON.stringify(user))
    },
    clearAuth() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
  },
})
