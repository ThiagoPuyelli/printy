import { AppProvider } from './AppProvider'
import { usePrintyApp } from './use-printy-app'
import { AppShell } from '../shared/ui/app-shell'
import { HomeScreen } from '../features/home/components/home-screen'
import { FormatsScreen } from '../features/formats/components/formats-screen'
import { PrintersScreen } from '../features/catalog/components/printers-screen'
import { PrinterDetailScreen } from '../features/catalog/components/printer-detail-screen'
import { ConfigureOrderScreen } from '../features/orders/components/configure-order-screen'
import { CheckoutScreen } from '../features/checkout/components/checkout-screen'
import { OrderConfirmationScreen } from '../features/checkout/components/order-confirmation-screen'
import { ProfileScreen } from '../features/profile/components/profile-screen'
import { AssistantScreen } from '../features/assistant/components/assistant-screen'
import { AuthProvider } from '../features/auth/components/auth-provider'

function RoutedApplication() {
  const { route } = usePrintyApp()

  const screen = {
    home: <HomeScreen />,
    formats: <FormatsScreen />,
    printers: <PrintersScreen />,
    'printer-detail': <PrinterDetailScreen />,
    'configure-order': <ConfigureOrderScreen />,
    checkout: <CheckoutScreen />,
    profile: <ProfileScreen />,
    assistant: <AssistantScreen />,
    'order-confirmation': <OrderConfirmationScreen />,
  }[route]

  return <AppShell>{screen}</AppShell>
}

export default function App() {
  return <AuthProvider><AppProvider><RoutedApplication /></AppProvider></AuthProvider>
}
