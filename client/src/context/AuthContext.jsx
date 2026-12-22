import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getToken, setToken } from '../api/client';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { addToast } = useToast();

  const loadMe = useCallback(async () => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
    } catch {
      setToken('');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    setUser(data.user);
    setAuthModalOpen(false);
    addToast(`Welcome back, ${data.user.name}!`, 'success');
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setToken(data.token);
    setUser(data.user);
    setAuthModalOpen(false);
    addToast(`Welcome to Lynxes! You earned 250 LynxCoins.`, 'success');
    return data.user;
  };

  const logout = () => {
    setToken('');
    setUser(null);
    addToast('Logged out successfully.');
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      setAuthModalOpen(true);
      addToast('Please log in to save items to your wishlist.', 'info');
      return;
    }
    const data = await apiRequest(`/auth/wishlist/${productId}`, { method: 'POST' });
    setUser((prev) => ({ ...prev, wishlist: data.wishlist }));
    const saved = data.wishlist.includes(String(productId));
    addToast(saved ? 'Added to your Lynxes Wishlist!' : 'Removed from Wishlist.', 'success');
  };

  const addAddress = async (address) => {
    const data = await apiRequest('/auth/addresses', {
      method: 'POST',
      body: JSON.stringify(address),
    });
    setUser(data.user);
    addToast('Address saved successfully.', 'success');
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authModalOpen,
        setAuthModalOpen,
        login,
        register,
        logout,
        toggleWishlist,
        addAddress,
        refreshUser: loadMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
