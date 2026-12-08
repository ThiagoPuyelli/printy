import { useContext } from 'react'
import { PrintyAppContext } from './printy-app-context'

export function usePrintyApp() {
  const context = useContext(PrintyAppContext)
  if (!context) throw new Error('usePrintyApp debe usarse dentro de AppProvider')
  return context
}
