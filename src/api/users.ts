/**
 * User-profile endpoints.
 */
import { api } from '../lib/apiClient';

export interface ApiUserProfile {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  preferredCurrency: string;
  notificationsEnabled: boolean;
  budgetAlertsEnabled: boolean;
  billRemindersEnabled: boolean;
  themePreference: string;
}

export const fetchProfile = () => api.get<ApiUserProfile>('/users/profile');

export const updateProfile = (patch: Partial<ApiUserProfile>) =>
  api.patch<ApiUserProfile>('/users/profile', patch);
