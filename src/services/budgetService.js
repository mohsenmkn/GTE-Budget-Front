import api from '@/api/axios'

export default {
  async getCycles() {
    const { data } = await api.get('budget/cycles')
    return data.data
  },
  async createCycle(payload) {
    const { data } = await api.post('budget/cycles', payload)
    return data.data
  },
  async updateCycle(id, payload) {
    const { data } = await api.put(`budget/cycles/${id}`, payload)
    return data.data
  },
  async deleteCycle(id) {
    await api.delete(`budget/cycles/${id}`)
  },
}
