// Environment Configuration
const ENV = {
  development: {
    API_BASE_URL: 'http://10.132.236.160:8082/api',
    BACKEND_URL: 'http://10.132.236.160:8082',
  },
  production: {
    API_BASE_URL: 'https://your-deployed-backend.com/api', // Replace with your cloud URL
    BACKEND_URL: 'https://your-deployed-backend.com', // Replace with your cloud URL
  },
  staging: {
    API_BASE_URL: 'https://your-staging-backend.com/api', // Replace with your staging URL
    BACKEND_URL: 'https://your-staging-backend.com', // Replace with your staging URL
  }
};

// Get current environment (default to development)
const getEnvironment = () => {
  // You can set this via environment variable
  const env = process.env.EXPO_PUBLIC_ENV || 'development';
  return ENV[env] || ENV.development;
};

export const config = getEnvironment();
export default config; 