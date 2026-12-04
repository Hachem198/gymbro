import { clearToken, getToken } from "./session";

const API_URL = process.env.EXPO_PUBLIC_API_URL?.trim() || "";

if (API_URL) {
  console.log("API URL", API_URL);
} else {
  console.error("EXPO_PUBLIC_API_URL is missing");
}

export class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

type Options = {
  method?: string;
  body?: unknown;
  token?: string | null;
};

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;
let unauthorizedPromise: Promise<void> | null = null;

export function setUnauthorizedHandler(
  handler: UnauthorizedHandler | null,
): void {
  unauthorizedHandler = handler;
}

function rejectSession(path: string): Promise<void> {
  if (unauthorizedPromise) return unauthorizedPromise;

  console.log("Access token rejected, logging out", path);
  unauthorizedPromise = (async () => {
    try {
      await clearToken();
    } catch (error) {
      console.error("Failed to clear session after rejected token", error);
    }
    unauthorizedHandler?.();
  })().finally(() => {
    unauthorizedPromise = null;
  });

  return unauthorizedPromise;
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  if (!API_URL) {
    throw new ApiError(0, "EXPO_PUBLIC_API_URL is not set");
  }

  let token: string | null;
  if (options.token !== undefined) {
    token = options.token;
  } else {
    try {
      token = await getToken();
    } catch (error) {
      console.error("Failed to read session token", path, error);
      throw new ApiError(0, "Impossible de lire la session");
    }
  }

  let response: Response;
  try {
    console.log("API request", options.method ?? "GET", path);
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch (error) {
    console.error("API request failed", path, error);
    throw new ApiError(0, "Impossible de joindre le serveur");
  }

  const json = await response.json();
  if (!json.success) {
    const statusCode = json.error?.statusCode;
    const message = json.error?.message;
    console.error("API error", path, statusCode, message);

    if (token && statusCode === 401) {
      await rejectSession(path);
    }

    throw new ApiError(statusCode, message);
  }
  return json.data as T;
}
