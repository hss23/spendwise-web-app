
import React, { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface AuthRequiredProps {
  children: React.ReactNode;
}

const AuthRequired: React.FC<AuthRequiredProps> = ({ children }) => {
  const { isAuthenticated, hasCompletedProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    // Check if user has completed profile and redirect if needed
    // Only redirect if not already on profile page and not in onboarding flow
    const isOnboardingRoute = [
      "/currency-selection",
      "/security-setup",
      "/settings/profile",
    ].includes(location.pathname);
    
    const isProfileRoute = location.pathname === "/settings/profile";
    
    if (!hasCompletedProfile() && !isProfileRoute && !isOnboardingRoute) {
      navigate("/settings/profile");
    }
  }, [isAuthenticated, hasCompletedProfile, navigate, location.pathname]);

  return <>{children}</>;
};

export default AuthRequired;
