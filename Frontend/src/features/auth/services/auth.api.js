import { request } from "../../../services/api.js";

const authPath = "/api/v1/auth";

async function submit(path, credentials) {
  const response = await request(`${authPath}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return response.json();
}

export const register = (credentials) => submit("register", credentials);
export const login = (credentials) => submit("login", credentials);
export const logout = () => request(`${authPath}/logout`);

export async function getProfile() {
  const response = await request(`${authPath}/profile`);
  return response.json();
}
