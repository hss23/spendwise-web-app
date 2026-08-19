import { toast } from "sonner";
import { api, ApiError, AUTH_STATE_KEY } from "../lib/apiClient";

// Types
export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  preferredCurrency?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  accessToken: string | null;
  user: AuthUser | null;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  preferredCurrency?: string;
}

const EMPTY_STATE: AuthState = {
  isAuthenticated: false,
  accessToken: null,
  user: null,
};

// Shape returned by POST /auth/login
interface LoginResponse {
  access_token: string;
  user: AuthUser;
}

// Shape returned by GET /users/profile (Mongo document, hence _id).
interface ApiUserProfile {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  preferredCurrency?: string;
}

/**
 * Mirror the signed-in account into the localStorage keys the rest of the app
 * reads directly - onboarding completion checks and currency formatting both
 * predate the API integration and still read these.
 */
const persistProfileLocals = (user: AuthUser) => {
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  if (displayName) {
    localStorage.setItem("spendwise-username", displayName);
    localStorage.setItem("spendwise-profile-complete", "true");
  }
  localStorage.setItem("spendwise-email", user.email);
  if (user.preferredCurrency) {
    localStorage.setItem("spendwise-currency", user.preferredCurrency);
  }
};

export const AuthService = {
  // Initialize auth state from localStorage
  getInitialState: (): AuthState => {
    const storedState = localStorage.getItem(AUTH_STATE_KEY);
    if (!storedState) return { ...EMPTY_STATE };

    try {
      const parsed = JSON.parse(storedState);
      // Guard against the pre-integration state shape (phoneNumber/otpId).
      if (!parsed?.accessToken) return { ...EMPTY_STATE };
      return {
        isAuthenticated: true,
        accessToken: parsed.accessToken,
        user: parsed.user ?? null,
      };
    } catch {
      return { ...EMPTY_STATE };
    }
  },

  // Save auth state to localStorage
  saveState: (state: AuthState) => {
    localStorage.setItem(AUTH_STATE_KEY, JSON.stringify(state));
  },

  clearState: () => {
    localStorage.removeItem(AUTH_STATE_KEY);
  },

  // Create an account, then sign in so the caller lands with a usable session.
  register: async (payload: RegisterPayload): Promise<AuthState> => {
    try {
      await api.post("/auth/register", payload);
      const state = await AuthService.login(payload.email, payload.password);
      toast.success("Account created");
      return state;
    } catch (error) {
      toast.error(describe(error, "Could not create your account."));
      throw error;
    }
  },

  // Exchange email + password for a JWT
  login: async (email: string, password: string): Promise<AuthState> => {
    try {
      const response = await api.post<LoginResponse>("/auth/login", { email, password });

      const state: AuthState = {
        isAuthenticated: true,
        accessToken: response.access_token,
        user: response.user ?? null,
      };
      AuthService.saveState(state);
      if (response.user) {
        persistProfileLocals(response.user);
      }

      return state;
    } catch (error) {
      toast.error(describe(error, "Could not sign you in."));
      throw error;
    }
  },

  /**
   * Adopt a token the backend already issued, used by the Google OAuth
   * callback. Unlike login(), there are no credentials to exchange - the
   * token arrives in the redirect URL, so the profile is fetched separately
   * to populate `user` and the same local keys login() sets.
   */
  loginWithToken: async (accessToken: string): Promise<AuthState> => {
    // Persist first: api.get reads the token straight back out of storage.
    AuthService.saveState({ isAuthenticated: true, accessToken, user: null });

    try {
      const profile = await api.get<ApiUserProfile>("/users/profile");
      const user: AuthUser = {
        id: profile._id,
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        preferredCurrency: profile.preferredCurrency,
      };

      const state: AuthState = { isAuthenticated: true, accessToken, user };
      AuthService.saveState(state);
      persistProfileLocals(user);

      return state;
    } catch (error) {
      // Never leave a half-authenticated state behind on failure.
      AuthService.clearState();
      toast.error(describe(error, "Could not complete Google sign-in."));
      throw error;
    }
  },

  // Invalidate the token server-side, then drop it locally.
  logout: async () => {
    try {
      if (AuthService.getInitialState().accessToken) {
        await api.post("/auth/logout");
      }
    } catch {
      // A failed logout call must not strand the user in a signed-in shell.
    } finally {
      AuthService.clearState();
      toast.info("You have been logged out");
    }
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => AuthService.getInitialState().isAuthenticated,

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

const describe = (error: unknown, fallback: string): string => {
  if (error instanceof ApiError) return error.message;
  // fetch() rejects with a TypeError when the API is unreachable.
  if (error instanceof TypeError) return "Cannot reach the SpendWise API. Is the backend running?";
  return fallback;
};
