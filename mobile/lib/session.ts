import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "gymbro.accessToken";
const USER_NAME_KEY = "gymbro.userName";

export function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
    console.log("Session token saved");
  } catch (error) {
    console.error("Failed to save session token", error);
    throw error;
  }
}

export async function clearToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_NAME_KEY);
    console.log("Session token cleared");
  } catch (error) {
    console.error("Failed to clear session token", error);
    throw error;
  }
}

export function getUserName(): Promise<string | null> {
  return SecureStore.getItemAsync(USER_NAME_KEY);
}

export async function setUserName(name: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(USER_NAME_KEY, name);
  } catch (error) {
    console.error("Failed to save user name", error);
  }
}