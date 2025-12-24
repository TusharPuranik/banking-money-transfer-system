const API_BASE_URL = "/api";

/**
 * Generic API request handler
 */
const apiRequest = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      },
      ...options
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

/**
 * Account API calls
 */
export const accountAPI = {
  // Create a new account
  create: async (accountData) => {
    return apiRequest("/accounts", {
      method: "POST",
      body: JSON.stringify(accountData)
    });
  },

  // Get all accounts
  getAll: async () => {
    return apiRequest("/accounts");
  },

  // Get account by ID
  getById: async (id) => {
    return apiRequest(`/accounts/${id}`);
  }
};

/**
 * Transaction API calls
 */
export const transactionAPI = {
  // Execute a transfer
  transfer: async (transferData) => {
    return apiRequest("/transactions/transfer", {
      method: "POST",
      body: JSON.stringify(transferData)
    });
  },

  // Get transaction history
  getHistory: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString
      ? `/transactions?${queryString}`
      : "/transactions";
    return apiRequest(endpoint);
  },

  // Get transaction by ID
  getById: async (id) => {
    return apiRequest(`/transactions/${id}`);
  }
};
