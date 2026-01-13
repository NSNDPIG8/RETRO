import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode
} from "react";
import axios from "axios";
import { User } from "../AuthPage/types";

/* =======================
   TYPES
======================= */

interface AuthUser extends User {
  access_token: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
  loading: boolean;
}

/* =======================
   CONTEXT
======================= */

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/* =======================
   PROVIDER
======================= */

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  /* =======================
     LOAD USER FROM STORAGE
  ======================= */
  useEffect(() => {
    const storedUser = localStorage.getItem("auth_user");

    if (storedUser) {
      const parsedUser: AuthUser = JSON.parse(storedUser);
      setUser(parsedUser);

      // set token cho axios
      axios.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${parsedUser.access_token}`;
    }

    setLoading(false);
  }, []);

  /* =======================
     LOGIN
  ======================= */
  const login = (userData: AuthUser) => {
    setUser(userData);
    localStorage.setItem("auth_user", JSON.stringify(userData));

    axios.defaults.headers.common[
      "Authorization"
    ] = `Bearer ${userData.access_token}`;
  };

  /* =======================
     LOGOUT
  ======================= */
  const logout = () => {
    setUser(null);
    localStorage.removeItem("auth_user");
    delete axios.defaults.headers.common["Authorization"];
  };

  /* =======================
     CONTEXT VALUE
  ======================= */
  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/* =======================
   HOOK
======================= */

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
