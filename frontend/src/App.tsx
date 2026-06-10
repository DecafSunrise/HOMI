import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Layout } from '@/components/Layout'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ToastProvider } from '@/components/Toast'
import { Dashboard } from '@/pages/Dashboard'
import { Properties } from '@/pages/Properties'
import { PropertyDetail } from '@/pages/PropertyDetail'
import { SlotDetail } from '@/pages/SlotDetail'
import { ApplianceDetail } from '@/pages/ApplianceDetail'
import { Maintenance } from '@/pages/Maintenance'
import { Archive } from '@/pages/Archive'
import { Settings } from '@/pages/Settings'

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 10_000 } } })

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <ErrorBoundary>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/properties" element={<Properties />} />
                <Route path="/properties/:id" element={<PropertyDetail />} />
                <Route path="/slots/:id" element={<SlotDetail />} />
                <Route path="/appliances/:id" element={<ApplianceDetail />} />
                <Route path="/maintenance" element={<Maintenance />} />
                <Route path="/archive" element={<Archive />} />
                <Route path="/settings" element={<Settings />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  )
}
