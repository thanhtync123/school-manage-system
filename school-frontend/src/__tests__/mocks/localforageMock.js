// localforageMock.js
// Mock đơn giản cho localforage
let storage = {};

const localforageMock = {
  getItem: jest.fn(async (key) => {
    return storage[key] || null;
  }),
  setItem: jest.fn(async (key, value) => {
    storage[key] = value;
    return value;
  }),
  removeItem: jest.fn(async (key) => {
    delete storage[key];
  }),
  keys: jest.fn(async () => Object.keys(storage)),
  clear: jest.fn(async () => { storage = {}; }),
  _reset: () => { storage = {}; } // dùng trong beforeEach
};

export default localforageMock;
