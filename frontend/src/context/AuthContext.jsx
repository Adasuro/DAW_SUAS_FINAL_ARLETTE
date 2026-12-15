import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setUnauthorizedHandler } from '../services/api';
import { loginRequest, registerRequest } from '../services/authService';
import { clearSession, getStoredUser, getToken, isTokenExpired, saveSession } from '../services/storage';

const AuthContext = createContext(null);

function loadInitialState() {
  const token = getToken();
  const user = getStoredUser();
  if (!token || isTokenExpired(token)) {
    clearSession();
    return { token: null, user: null };
  }
  return { token, user };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadInitialState);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);

  const logout = useCallback((expired = false) => {
    clearSession();
    setSession({ token: null, user: null });
    setSessionExpiredNotice(expired);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => logout(true));
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const applyAuthResponse = useCallback((authData) => {
    saveSession(authData.token, authData.user);
    setSession({ token: authData.token, user: authData.user });
    setSessionExpiredNotice(false);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const authData = await loginRequest(credentials);
      applyAuthResponse(authData);
      return authData;
    },
    [applyAuthResponse]
  );

  const register = useCallback(
    async (payload) => {
      const authData = await registerRequest(payload);
      applyAuthResponse(authData);
      return authData;
    },
    [applyAuthResponse]
  );

  const value = useMemo(
    () => ({
      token: session.token,
      user: session.user,
      isAuthenticated: Boolean(session.token),
      sessionExpiredNotice,
      dismissExpiredNotice: () => setSessionExpiredNotice(false),
      login,
      register,
      logout: () => logout(false),
    }),
    [session, sessionExpiredNotice, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider');
  }
  return ctx;
}
