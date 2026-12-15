/* eslint-disable no-underscore-dangle */
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

import { remoteDb } from '../shared/config/pouchdb'
import Permissions from '../shared/model/Permissions'
import User from '../shared/model/User'
import { AppThunk } from '../shared/store'

export interface LoginError {
  message?: string
  username?: string
  password?: string
}

export interface UserState {
  permissions: (Permissions | null)[]
  user?: User
  loginError?: LoginError
  isLoadingSession?: boolean
}

export const allPermissions: (Permissions | null)[] = [
  Permissions.ReadPatients,
  Permissions.WritePatients,
  Permissions.ReadAppointments,
  Permissions.WriteAppointments,
  Permissions.DeleteAppointment,
  Permissions.AddAllergy,
  Permissions.AddDiagnosis,
  Permissions.ViewLabs,
  Permissions.ViewLab,
  Permissions.RequestLab,
  Permissions.CompleteLab,
  Permissions.CancelLab,
  Permissions.ViewIncident,
  Permissions.ViewIncidents,
  Permissions.ReportIncident,
  Permissions.ResolveIncident,
  Permissions.ViewIncidentWidgets,
  Permissions.AddCarePlan,
  Permissions.ReadCarePlan,
  Permissions.AddCareGoal,
  Permissions.ReadCareGoal,
  Permissions.RequestMedication,
  Permissions.CompleteMedication,
  Permissions.CancelMedication,
  Permissions.ViewMedications,
  Permissions.ViewMedication,
  Permissions.AddVisit,
  Permissions.ReadVisits,
  Permissions.ViewImagings,
  Permissions.RequestImaging,
]

const initialState: UserState = {
  user: undefined,
  permissions: [],
  isLoadingSession: false,
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    fetchPermissions(state, { payload }: PayloadAction<Permissions[]>) {
      state.permissions = payload
    },
    loginSuccess(
      state,
      { payload }: PayloadAction<{ user: User; permissions?: (Permissions | null)[] }>,
    ) {
      state.user = payload.user
      state.permissions = payload.permissions || allPermissions
      state.loginError = undefined
      state.isLoadingSession = false
    },
    loginError(state, { payload }: PayloadAction<LoginError>) {
      state.loginError = payload
      state.isLoadingSession = false
    },
    clearLoginError(state) {
      state.loginError = undefined
    },
    logoutSuccess(state) {
      state.user = undefined
      state.permissions = []
      state.loginError = undefined
      state.isLoadingSession = false
    },
    setSessionLoading(state, { payload }: PayloadAction<boolean>) {
      state.isLoadingSession = payload
    },
  },
})

export const {
  fetchPermissions,
  loginError,
  clearLoginError,
  loginSuccess,
  logoutSuccess,
  setSessionLoading,
} = userSlice.actions

export const getCurrentSession = (username: string): AppThunk => async (dispatch) => {
  try {
    let userDoc: any
    try {
      userDoc = await remoteDb.getUser(username)
    } catch {
      userDoc = {
        _id: `org.couchdb.user:${username}`,
        metadata: {
          givenName: username === 'admin' ? 'System' : username,
          familyName: username === 'admin' ? 'Administrator' : 'Officer',
        },
      }
    }

    dispatch(
      loginSuccess({
        user: {
          id: userDoc._id,
          givenName: (userDoc as any).metadata?.givenName || username,
          familyName: (userDoc as any).metadata?.familyName || '',
        },
        permissions: allPermissions,
      }),
    )
  } catch (error) {
    dispatch(logoutSuccess())
  }
}

export const login = (username: string, password: string): AppThunk => async (dispatch) => {
  try {
    const response = await remoteDb.logIn(username, password)
    let userDoc: any
    try {
      userDoc = await remoteDb.getUser(response.name)
    } catch {
      userDoc = {
        _id: `org.couchdb.user:${response.name}`,
        metadata: {
          givenName: response.name === 'admin' ? 'System' : response.name,
          familyName:
            response.roles && response.roles.includes('_admin') ? 'Administrator' : 'Officer',
        },
      }
    }

    dispatch(
      loginSuccess({
        user: {
          id: userDoc._id,
          givenName: (userDoc as any).metadata?.givenName || response.name,
          familyName: (userDoc as any).metadata?.familyName || '',
        },
        permissions: allPermissions,
      }),
    )
  } catch (error: any) {
    if (!username || !password) {
      dispatch(
        loginError({
          message: 'user.login.error.message.required',
          username: 'user.login.error.username.required',
          password: 'user.login.error.password.required',
        }),
      )
    } else if (error && error.status === 401) {
      dispatch(
        loginError({
          message: 'user.login.error.message.incorrect',
        }),
      )
    } else {
      dispatch(
        loginError({
          message: 'user.login.error.message.incorrect',
        }),
      )
    }
  }
}

export const logout = (): AppThunk => async (dispatch) => {
  try {
    await remoteDb.logOut()
  } catch {
    // Ignore offline or session expiry errors during logout
  }
  dispatch(logoutSuccess())
}

export default userSlice.reducer
