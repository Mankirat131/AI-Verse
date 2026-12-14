import { useCallback, useState } from "react";
import { AuthContext } from "./contextObjects";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  scrubLegacyStorage,
} from "../services/storageService";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    scrubLegacyStorage();
    return getCurrentUser();
  });
  const [authError, setAuthError] = useState(null);

  const signup = useCallback(async (username, email, password) => {
    setAuthError(null);
    const result = await registerUser({ username, email, password });
    if (!result.success) {
      return result;
    }
    setUser(result.user);
    return {
      success: true,
      message: result.message || "Account created successfully!",
    };
  }, []);

  const login = useCallback(async (email, password) => {
    setAuthError(null);
    const result = await loginUser({ email, password });
    if (!result.success) {
      return result;
    }
    setUser(result.user);
    return {
      success: true,
      message: result.message || "Logged in successfully.",
    };
  }, []);

  const logout = useCallback(() => {
    logoutUser();
    setUser(null);
    setAuthError(null);
  }, []);

  const refreshProfile = useCallback(() => {
    setUser(getCurrentUser());
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: false,
        authError,
        signup,
        login,
        logout,
        refreshProfile,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
