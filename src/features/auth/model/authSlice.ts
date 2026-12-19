import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { User } from '@/core/domain/types';
import type { AsyncStatus } from '@/shared/types/async';
import { authApi } from '../api/authApi';

export interface AuthState {
  token: string | null;
  user: User | null;
  /** login request */
  status: AsyncStatus;
  error: string | null;
  /** restoring the session from a saved token */
  restoreStatus: AsyncStatus;
  /** profile update request */
  profileStatus: AsyncStatus;
  profileError: string | null;
}

export const initialAuthState: AuthState = {
  token: null,
  user: null,
  status: 'idle',
  error: null,
  restoreStatus: 'idle',
  profileStatus: 'idle',
  profileError: null,
};

export const login = createAsyncThunk(
  'auth/login',
  ({ email, password }: { email: string; password: string }) => authApi.login(email, password),
);

export const restoreSession = createAsyncThunk('auth/restoreSession', () => authApi.me());

export const updateProfile = createAsyncThunk('auth/updateProfile', (name: string) =>
  authApi.updateProfile(name),
);

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    logout: () => initialAuthState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.restoreStatus = 'succeeded';
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Login failed';
      })
      .addCase(restoreSession.pending, (state) => {
        state.restoreStatus = 'loading';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.restoreStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.restoreStatus = 'failed';
        state.token = null;
        state.user = null;
      })
      .addCase(updateProfile.pending, (state) => {
        state.profileStatus = 'loading';
        state.profileError = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profileStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.profileStatus = 'failed';
        state.profileError = action.error.message ?? 'Could not save the profile';
      });
  },
  selectors: {
    selectAuthToken: (state) => state.token,
    selectCurrentUser: (state) => state.user,
    selectIsAuthenticated: (state) => state.token !== null,
    selectLoginStatus: (state) => state.status,
    selectLoginError: (state) => state.error,
    selectRestoreStatus: (state) => state.restoreStatus,
    selectProfileStatus: (state) => state.profileStatus,
    selectProfileError: (state) => state.profileError,
  },
});

export const { logout } = authSlice.actions;
export const {
  selectAuthToken,
  selectCurrentUser,
  selectIsAuthenticated,
  selectLoginStatus,
  selectLoginError,
  selectRestoreStatus,
  selectProfileStatus,
  selectProfileError,
} = authSlice.selectors;
export default authSlice.reducer;
