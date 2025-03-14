import '@testing-library/jest-dom';

// Mock chrome.runtime API
global.chrome = {
  runtime: {
    sendMessage: jest.fn(),
    onMessage: {
      addListener: jest.fn(),
      removeListener: jest.fn(),
    },
  },
  storage: {
    local: {
      get: jest.fn(),
      set: jest.fn(),
    },
  },
};

// Reset all mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
}); 