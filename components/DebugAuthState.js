// Created by FDC for debugging the Auth Store
import { useAuthStore } from '../stores/useAuthStore'

export default function DebugAuthState() {
  const user = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const isLoading = useAuthStore(s => s.isLoadingProfile)
  const error = useAuthStore(s => s.error)

  return (
    <pre style={{ padding: 12, background: '#111', color: '#0f0' }}>
      {JSON.stringify({ isLoading, error, user, profile }, null, 2)}
    </pre>
  )
}