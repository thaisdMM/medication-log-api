function readApiUrl() {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (!apiUrl) {
    throw new Error(
      "VITE_API_URL is not set: copy frontend/.env.example to frontend/.env.",
    );
  }
  return apiUrl;
}

export const API_URL = readApiUrl();
