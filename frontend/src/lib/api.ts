const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

class ApiError extends Error {
  status: number;
  details?: any;

  constructor(status: number, message: string, details?: any) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("nexusgrid_token") : null;

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch (err: any) {
    throw new ApiError(0, err.message === "Failed to fetch"
      ? "Failed to connect to server. The API may be waking up from idle — please try again in a minute."
      : err.message || "Network error");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(res.status, data.error?.message || "Request failed", data.error?.details);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export function api<T = any>(path: string, options?: RequestInit): Promise<T> {
  return request<T>(path, options);
}

api.get = <T = any>(path: string) => request<T>(path);
api.post = <T = any>(path: string, body?: any) =>
  request<T>(path, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body) });
api.put = <T = any>(path: string, body?: any) =>
  request<T>(path, { method: "PUT", body: JSON.stringify(body) });
api.del = <T = any>(path: string) => request<T>(path, { method: "DELETE" });

api.downloadFile = async (path: string): Promise<Blob> => {
  const token = typeof window !== "undefined" ? localStorage.getItem("nexusgrid_token") : null;
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { headers });
  if (!res.ok) throw new Error("Download failed");
  return res.blob();
};

export { ApiError };
export default api;
