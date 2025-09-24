import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  accessToken: string | null;
  user: { id: string; name: string } | null;
  role: "user" | "doctor" | null;
}

const initialState: AuthState = {
  accessToken: null,
  user: null,
  role: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAccessToken(state, action: PayloadAction<string | null>) {
      state.accessToken = action.payload;
    },
    setUser(state, action: PayloadAction<{ id: string; name: string } | null>) {
      state.user = action.payload;
    },
    setRole(state, action: PayloadAction<"user" | "doctor" | null>) {
      state.role = action.payload;
    },
    clearAuth(state) {
      state.accessToken = null;
      state.user = null;
      state.role = null;
    },
  },
});

export const { setAccessToken, setUser, clearAuth, setRole } =
  authSlice.actions;
export default authSlice.reducer;
