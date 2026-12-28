import api from './api';

export const orderService = {
  async createOrder(shippingAddress) {
    const { data } = await api.post('/orders', { shippingAddress });
    return data;
  },
  async getMyOrders() {
    const { data } = await api.get('/orders/my-orders');
    return data;
  },
  async getOrderById(id) {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },
};

export const adminService = {
  async getStats() {
    const { data } = await api.get('/admin/stats');
    return data;
  },
  async getOrders(status = '') {
    const params = status && status !== 'All' ? { status } : {};
    const { data } = await api.get('/admin/orders', { params });
    return data;
  },
  async updateOrderStatus(id, status) {
    const { data } = await api.patch(`/admin/orders/${id}/status`, { status });
    return data;
  },
};
