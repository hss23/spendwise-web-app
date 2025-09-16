
import { toast } from "sonner";

// Types
export interface AuthState {
  isAuthenticated: boolean;
  phoneNumber: string | null;
  isVerified: boolean;
  otpId: string | null;
}

// Simulate auth state with localStorage
const AUTH_STATE_KEY = "spendwise-auth-state";

// AuthService with methods to handle authentication
export const AuthService = {
  // Initialize auth state from localStorage
  getInitialState: (): AuthState => {
    const storedState = localStorage.getItem(AUTH_STATE_KEY);
    if (storedState) {
      return JSON.parse(storedState);
    }
    return {
      isAuthenticated: false,
      phoneNumber: null,
      isVerified: false,
      otpId: null,
    };
  },

  // Save auth state to localStorage
  saveState: (state: AuthState) => {
    localStorage.setItem(AUTH_STATE_KEY, JSON.stringify(state));
  },

  // Login with phone number and request OTP
  loginWithPhone: async (phoneNumber: string): Promise<string> => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      // Generate a random OTP ID for verification
      const otpId = Math.random().toString(36).substring(2, 15);
      
      // Clear any existing user data to simulate new user
      localStorage.removeItem('spendwise-currency');
      localStorage.removeItem('spendwise-username');
      localStorage.removeItem('spendwise-email');
      localStorage.removeItem('spendwise-bio');
      localStorage.removeItem('spendwise-avatar');
      localStorage.removeItem('spendwise-profile-complete');
      localStorage.removeItem('spendwise-security');
      localStorage.removeItem('spendwise-pin');
      
      // Update auth state
      const currentState = AuthService.getInitialState();
      const newState = {
        ...currentState,
        phoneNumber,
        otpId,
        isAuthenticated: false,
        isVerified: false,
      };
      AuthService.saveState(newState);
      
      toast.success("OTP sent to your mobile number");
      return otpId;
    } catch (error) {
      toast.error("Failed to send OTP. Please try again.");
      throw error;
    }
  },

  // Verify OTP
  verifyOtp: async (otp: string): Promise<boolean> => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      // For demo, any valid 4-digit OTP except "0000" passes verification
      if (otp === "0000") {
        toast.error("Invalid OTP. Please try again.");
        return false;
      }
      
      // Update auth state
      const currentState = AuthService.getInitialState();
      const newState = {
        ...currentState,
        isAuthenticated: true,
        isVerified: true,
      };
      AuthService.saveState(newState);
      
      toast.success("Phone number verified successfully");
      return true;
    } catch (error) {
      toast.error("Verification failed. Please try again.");
      throw error;
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem(AUTH_STATE_KEY);
    toast.info("You have been logged out");
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const state = AuthService.getInitialState();
    return state.isAuthenticated && state.isVerified;
  },

  // Check if user has completed profile
  hasCompletedProfile: () => {
    // Check if explicit profile complete flag is set
    const profileComplete = localStorage.getItem('spendwise-profile-complete') === 'true';
    if (profileComplete) return true;
    
    // Otherwise check if username is set and not the default
    const username = localStorage.getItem('spendwise-username');
    return !!username && username !== 'User' && username.trim() !== '';
  },
};
