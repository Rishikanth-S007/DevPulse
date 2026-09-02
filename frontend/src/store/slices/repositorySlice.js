import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  repositories: [],
  loading: false,
};

const repositorySlice = createSlice({
  name: "repository",
  initialState,
  reducers: {
    setRepositories: (state, action) => {
      state.repositories = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const { setRepositories, setLoading } = repositorySlice.actions;
export default repositorySlice.reducer;
