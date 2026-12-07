const apiOrigin = "http://localhost:3000";

export async function request(path, options) {
  const response = await fetch(`${apiOrigin}${path}`, { credentials: "include", ...options });

  if (!response.ok) {
    const error = new Error("The request could not be completed.");
    error.status = response.status;
    throw error;
  }

  return response;
}
