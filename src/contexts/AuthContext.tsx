
import React, { createContext, useContext, useState, useEffect } from "react";
import { AuthService, AuthState } from "../services/AuthService";

interface AuthContextType extends AuthState {
  login: (phoneNumber: string) => Promise<string>;
  verify: (otp: string) => Promise<boolean>;
  logout: () => void;
  hasCompletedProfile: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>(AuthService.getInitialState());

  // Update auth state when localStorage changes
  useEffect(() => {
    const handleStorageChange = () => {
      setAuthState(AuthService.getInitialState());
    };

    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const login = async (phoneNumber: string) => {
    const otpId = await AuthService.loginWithPhone(phoneNumber);
    setAuthState({
      ...authState,
      phoneNumber,
      otpId,
    });
    return otpId;
  };

  const verify = async (otp: string) => {
    const success = await AuthService.verifyOtp(otp);
    if (success) {
      setAuthState({
        ...authState,
        isAuthenticated: true,
        isVerified: true,
      });
    }
    return success;
  };

  const logout = () => {
    AuthService.logout();
    setAuthState({
      isAuthenticated: false,
      phoneNumber: null,
      isVerified: false,
      otpId: null,
    });
  };

  const hasCompletedProfile = () => {
    return AuthService.hasCompletedProfile();
  };

  const value = {
    ...authState,
    login,
    verify,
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
