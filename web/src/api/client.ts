const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

type ErrorEnvelope = { code?: string; message?: string };

/** Mirrors the backend's {code, message} error envelope (platform/web.Error). */
export class ApiError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export async function api<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body: ErrorEnvelope | null = await res.json().catch(() => null);
    throw new ApiError(body?.code ?? "UNKNOWN", body?.message ?? res.statusText, res.status);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

/** Renders any thrown error as UI-safe text, without leaking non-ApiError internals. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return "something went wrong, please try again";
  return "something went wrong, please try again";
}
