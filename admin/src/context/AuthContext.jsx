import { createContext, useContext, useEffect, useState } from "react";
import { fetchCurrentUser } from "../api/auth";

const AuthContext = createContext(null);
const storageKey = "admin-access-token";

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(storageKey));
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(localStorage.getItem(storageKey)));

  useEffect(() => {
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    fetchCurrentUser(token)
      .then((profile) => {
        setUser(profile);
      })
      .catch(() => {
        localStorage.removeItem(storageKey);
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [token]);

  const completeSignIn = async (accessToken) => {
    localStorage.setItem(storageKey, accessToken);
    setToken(accessToken);
    const profile = await fetchCurrentUser(accessToken);
    setUser(profile);
    return profile;
  };

  const signOut = () => {
    localStorage.removeItem(storageKey);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isLoading,
        completeSignIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  return useContext(AuthContext);
}

export { AuthProvider, useAuth };
