import config from '../config/environment';

// API Configuration - Uses environment-based configuration
const API_BASE_URL = config.API_BASE_URL;

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    console.log('API Base URL:', this.baseURL); // For debugging
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorData}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      } else {
        return await response.text();
      }
    } catch (error) {
      console.error('API Request failed:', error);
      // Check if it's a network error
      if (error.message.includes('Network request failed') || error.message.includes('fetch')) {
        throw new Error('Unable to connect to server. Please check your internet connection and try again.');
      }
      throw error;
    }
  }

  async register(userData) {
    const response = await this.makeRequest('/register', {
      method: 'POST',
      body: JSON.stringify({
        email: userData.email,
        username: userData.username,
        password: userData.password,
      }),
    });
    
    // Handle new JSON response format
    if (response && response.success) {
      return response.data;
    } else {
      throw new Error(response?.message || 'Registration failed');
    }
  }

  async login(credentials) {
    const response = await this.makeRequest('/login', {
      method: 'POST',
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    });
    
    // Handle new JSON response format
    if (response && response.success && response.token) {
      return { token: response.token };
    } else {
      throw new Error(response?.message || 'Login failed');
    }
  }

  async validateToken(token) {
    try {
      const response = await this.makeRequest('/validate-token', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      // Handle new JSON response format
      return response && response.success;
    } catch (error) {
      return false;
    }
  }
}

export default new ApiService(); 