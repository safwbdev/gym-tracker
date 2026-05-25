import { useAuthStore } from '../../store/authStore';

export function useAuth() {
  const store = useAuthStore();

  return {
    user:            store.currentUser,
    isAuthenticated: store.isAuthenticated,
    isLoading:       store.isLoading,
    isDemo:          store.currentUser?.isDemo ?? false,

    login:              store.login,
    loginAsDemo:        store.loginAsDemo,   // ← must call store.loginAsDemo, NOT store.login
    register:           store.register,
    logout:             store.logout,
    updateProfile:      store.updateProfile,
    updateSettings:     store.updateSettings,
    completeOnboarding: store.completeOnboarding,
  };
}
