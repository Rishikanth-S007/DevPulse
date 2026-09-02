import { createSlice } from "@reduxjs/toolkit";

const rawUser = localStorage.getItem("user");
let parsedUser = null;
try {
  parsedUser = rawUser ? JSON.parse(rawUser) : null;
} catch (e) {
  parsedUser = null;
}

const initialState = parsedUser
  ? { isLoggedIn: true, user: parsedUser }
  : { isLoggedIn: false, user: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.isLoggedIn = true;
      state.user = action.payload;
    },
    logout: (state) => {
      state.isLoggedIn = false;
      state.user = null;
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
