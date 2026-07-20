import { Providers } from '@/components/providers'
import { AuthGuard } from '@/components/auth-guard'
import { Shell } from '@/components/dashboard/shell'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <AuthGuard>
        <Shell>{children}</Shell>
      </AuthGuard>
    </Providers>
  )
}
