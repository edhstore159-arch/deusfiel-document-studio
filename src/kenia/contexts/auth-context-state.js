import { createContext, useContext } from "react";

// Keep the context outside the component refresh boundary: refreshing the
// provider must not give existing consumers a different context instance.
export const AuthContext = createContext(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (auth === null) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }
  return auth;
}