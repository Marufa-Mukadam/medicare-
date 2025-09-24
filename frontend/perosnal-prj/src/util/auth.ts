// export const getAuthToken = () => {
//   const token = localStorage.getItem("accessToken");
//   return token;
// };

// export const getRole = (): string => {
//   const token = localStorage.getItem("role");
//   return token ?? "";
// };
// export const clearToken = () => {
//   const token = localStorage.removeItem("accessToken");
//   return token;
// };

// export const clearRole = () => {
//   const token = localStorage.removeItem("role");
//   return token;
// };

// authUtils.ts
import { store } from "./redux/store";

export const getAuthToken = () => {
  const state = store.getState();
  return state.auth.accessToken ?? null;
};

export const getRole = (): string => {
  const state = store.getState();
  return state.auth.role ?? "";
};

