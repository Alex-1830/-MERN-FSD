import {
  useEffect,
  useState,
} from "react";
import AuthContext from "./authContext";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/authApi";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const response = await getCurrentUser();
    setUser(response.data.user);
    return response.data.user;
  };

  useEffect(() => {
    // Initial authentication check on app load.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshUser()
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    setUser(response.data.user);
    return response;
  };

  const register = async (userData) => {
    const response = await registerUser(userData);
    setUser(response.data.user);
    return response;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
