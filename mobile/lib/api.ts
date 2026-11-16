import { getToken } from "./session";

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
    console.error(
      "API error",
      path,
      json.error?.statusCode,
      json.error?.message,
    );
    throw new ApiError(json.error.statusCode, json.error.message);
  }
  return json.data as T;
}
