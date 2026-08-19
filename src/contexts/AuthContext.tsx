
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthService, AuthState, RegisterPayload } from "../services/AuthService";
import { setUnauthorizedHandler } from "../lib/apiClient";

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  loginWithToken: (accessToken: string) => Promise<void>;
  logout: () => Promise<void>;
  hasCompletedProfile: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>(AuthService.getInitialState());
  const navigate = useNavigate();

  // Update auth state when localStorage changes (e.g. logout in another tab)
  useEffect(() => {
    const handleStorageChange = () => {
      setAuthState(AuthService.getInitialState());
    };

    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // The API client calls this when the backend rejects our token, so an expired
  // session drops the user back to the login screen instead of an empty shell.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      AuthService.clearState();
      setAuthState(AuthService.getInitialState());
      navigate("/login");
    });
    return () => setUnauthorizedHandler(null);
  }, [navigate]);

  const login = useCallback(async (email: string, password: string) => {
    setAuthState(await AuthService.login(email, password));
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    setAuthState(await AuthService.register(payload));
  }, []);

  const loginWithToken = useCallback(async (accessToken: string) => {
    setAuthState(await AuthService.loginWithToken(accessToken));
  }, []);

  const logout = useCallback(async () => {
    await AuthService.logout();
    setAuthState(AuthService.getInitialState());
  }, []);

  const hasCompletedProfile = useCallback(() => AuthService.hasCompletedProfile(), []);

  const value = {
    ...authState,
    login,
    register,
    loginWithToken,
    logout,
    hasCompletedProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
