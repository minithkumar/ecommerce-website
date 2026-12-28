import api from './api';

export const productService = {
  async getProducts(params = {}) {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        cleanParams[key] = value;
      }
    });
    const { data } = await api.get('/products', { params: cleanParams });
    return data;
  },
  async getProductById(id) {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },
  async createProduct(payload) {
    const { data } = await api.post('/products', payload);
    return data;
  },
  async updateProduct(id, payload) {
    const { data } = await api.put(`/products/${id}`, payload);
    return data;
  },
  async deleteProduct(id) {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
};
