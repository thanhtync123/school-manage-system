// axiosMock.js
// Mock đơn giản cho axios
const axiosMock = {
  get: jest.fn(async (url, config) => {
    return { data: { data: [] } };
  }),
  post: jest.fn(async (url, payload) => {
    return { data: { success: true } };
  })
};

export default axiosMock;
