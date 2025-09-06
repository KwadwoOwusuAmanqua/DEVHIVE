import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useState, useContext, useEffect } from 'react';
import apiService from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Restore previous logic: check for stored token and validate
      const storedToken = await AsyncStorage.getItem('auth-token');
      if (storedToken) {
        const isValid = await apiService.validateToken(storedToken);
        if (isValid) {
          // Extract user information from stored token
          const tokenParts = storedToken.split('.');
          if (tokenParts.length === 3) {
            try {
              const payload = JSON.parse(atob(tokenParts[1]));
              const email = payload.sub; // 'sub' is the subject field in JWT (email)
              const userId = payload.userId; // Extract userId from JWT claims
              const username = payload.username; // Extract username from claims
              const role = payload.role; // Extract role from claims
              const firstName = payload.firstName; // Extract firstName from claims
              const lastName = payload.lastName; // Extract lastName from claims
              const isActive = payload.isActive; // Extract isActive from claims
              
              setToken(storedToken);
              setIsLoggedIn(true);
              setUser({ 
                email, 
                username: username || email, 
                id: userId,
                role: role,
                firstName: firstName,
                lastName: lastName,
                isActive: isActive
              });
            } catch (error) {
              console.error('Error decoding stored JWT token:', error);
              // Fallback to basic user data
              setToken(storedToken);
              setIsLoggedIn(true);
              setUser({ email: 'user@example.com' }); // Placeholder user data
            }
          } else {
            // Fallback if token format is unexpected
          setToken(storedToken);
          setIsLoggedIn(true);
            setUser({ email: 'user@example.com' }); // Placeholder user data
          }
        } else {
          await AsyncStorage.removeItem('auth-token');
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await apiService.login({ email, password });
      const authToken = response.token;
      if (authToken && authToken !== "Failed" && !authToken.includes("Failed")) {
        // Extract user information from JWT token
        const tokenParts = authToken.split('.');
        if (tokenParts.length === 3) {
          try {
            const payload = JSON.parse(atob(tokenParts[1]));
            const username = payload.sub; // 'sub' is the subject field in JWT (email)
            const userId = payload.userId; // Extract userId from JWT claims
            const username_claim = payload.username; // Extract username from claims
            const role = payload.role; // Extract role from claims
            const firstName = payload.firstName; // Extract firstName from claims
            const lastName = payload.lastName; // Extract lastName from claims
            const isActive = payload.isActive; // Extract isActive from claims
            
            await AsyncStorage.setItem('auth-token', authToken);
            setToken(authToken);
            setIsLoggedIn(true);
            setUser({ 
              email, 
              username: username_claim || username, 
              id: userId,
              role: role,
              firstName: firstName,
              lastName: lastName,
              isActive: isActive
            });
            return true;
          } catch (error) {
            console.error('Error decoding JWT token:', error);
            // Fallback to just email if token decoding fails
            await AsyncStorage.setItem('auth-token', authToken);
            setToken(authToken);
            setIsLoggedIn(true);
            setUser({ email });
            return true;
          }
        } else {
          // Fallback if token format is unexpected
          await AsyncStorage.setItem('auth-token', authToken);
          setToken(authToken);
          setIsLoggedIn(true);
          setUser({ email });
          return true;
        }
      } else {
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const register = async (userData) => {
    try {
      const response = await apiService.register(userData);
      console.log('Registration successful:', response);
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('auth-token');
      setToken(null);
      setIsLoggedIn(false);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const clearAuth = async () => {
    try {
      await AsyncStorage.removeItem('auth-token');
      setToken(null);
      setIsLoggedIn(false);
      setUser(null);
      console.log('Authentication cleared successfully');
    } catch (error) {
      console.error('Clear auth error:', error);
    }
  };

  const value = {
    isLoggedIn,
    user,
    token,
    loading,
    login,
    register,
    logout,
    clearAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 