import api from './api.js'

const data = (promise) => promise.then((r) => r.data.data)

export const bank = {
  login: (payload) => data(api.post('/auth/login', payload)),
  register: (payload) => data(api.post('/auth/register', payload)),
  logout: () => api.post('/auth/logout'),
  profile: () => data(api.get('/profile')),
  updateProfile: (payload) => data(api.patch('/profile', payload)),
  changePassword: (payload) => api.put('/profile/password', payload),
  accounts: () => data(api.get('/accounts')),
  createAccount: (type) => data(api.post('/accounts', { type })),
  account: (id) => data(api.get(`/accounts/${id}`)),
  balance: (id) => data(api.get(`/accounts/${id}/balance`)),
  history: (id) => data(api.get(`/accounts/${id}/history`)),
  deposit: (id, amount) => data(api.post(`/accounts/${id}/deposits`, { amount })),
  withdraw: (id, amount) => data(api.post(`/accounts/${id}/withdrawals`, { amount })),
  transfer: (id, payload) => data(api.post(`/accounts/${id}/transfers`, payload)),
  beneficiaries: () => data(api.get('/beneficiaries')),
  createBeneficiary: (payload) => data(api.post('/beneficiaries', payload)),
  updateBeneficiary: (id, payload) => data(api.put(`/beneficiaries/${id}`, payload)),
  deleteBeneficiary: (id) => api.delete(`/beneficiaries/${id}`),
}
