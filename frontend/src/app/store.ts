import { configureStore } from '@reduxjs/toolkit'
import { veltroApi } from '../services/api'

export const store = configureStore({
  reducer: {
    [veltroApi.reducerPath]: veltroApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(veltroApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
