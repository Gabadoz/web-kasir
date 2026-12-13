export const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? "/api";

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}
