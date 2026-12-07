import { useContext } from "react";
import { AuthContext } from "../authContext.js";
import * as authAPI from "../services/auth.api.js";

export function useAuth() {
  const { user, loading, setUser } = useContext(AuthContext);

  async function handleLogin(credentials) {
    const { user } = await authAPI.login(credentials);
    setUser(user);
  }

  async function handleRegister(credentials) {
    const { user } = await authAPI.register(credentials);
    setUser(user);
  }

  async function handleLogout() {
    await authAPI.logout();
    setUser(null);
  }

  return { user, loading, handleRegister, handleLogin, handleLogout };
}
