// File created by FDC - DIFA HS25
// components/AuthSync.js
import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useAuthStore } from '../stores/useAuthStore'

export default function AuthSync({ children }) {
  const { data: session, status } = useSession()

  const reset = useAuthStore((s) => s.reset)           // oder clear(), falls dein Store so heißt
  const setUser = useAuthStore((s) => s.setUser)
  const fetchProfile = useAuthStore((s) => s.fetchProfile)

  useEffect(() => {
    if (status === 'loading') return

    if (!session?.user) {
      reset()
      return
    }

    const user = session.user
    setUser(user)

    if (user.id) {
      fetchProfile(user.id)
    }
  }, [status, session, reset, setUser, fetchProfile])

  return children
}
