import { create } from "zustand"

export const useLogin = create((set) => ({
  user: null,
  loading: true,
  pinVerified: false,
  authError: "",
  setSession: (user, pinVerified = false) => set({ user, pinVerified, loading: false, authError: "" }),
  lockDashboard: () => set({ pinVerified: false }),
  clearSession: () => set({ user: null, pinVerified: false, loading: false, authError: "" }),
  setLoading: (loading) => set({ loading }),
  setAuthError: (authError) => set({ authError, loading: false }),
}))
