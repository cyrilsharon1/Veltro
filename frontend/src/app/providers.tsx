import type { PropsWithChildren } from 'react'
import { Provider } from 'react-redux'
import { Toaster } from 'sonner'
import { store } from './store'

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <Provider store={store}>
      {children}
      <Toaster
        position="top-center"
        theme="dark"
        toastOptions={{ className: 'veltro-toast' }}
      />
    </Provider>
  )
}
