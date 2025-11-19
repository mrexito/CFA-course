// File created by FDC - DIFA HS25
// components/NavbarUserMenu.js
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { useRouter } from 'next/router'
import { useAuthStore } from '../stores/useAuthStore'

export default function NavbarUserMenu({ session }) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)
  const router = useRouter()

  // Profil aus dem AuthStore
  const profile = useAuthStore((s) => s.profile)

  // Identity-Daten
  const displayName =
    profile?.full_name ||
    session?.user?.name ||
    session?.user?.email ||
    'User'

  const displayEmail =
    profile?.email ||
    session?.user?.email ||
    ''

  const avatarInitial =
    displayName?.[0]?.toUpperCase() ||
    session?.user?.email?.[0]?.toUpperCase() ||
    'U'

  const toggleMenu = () => setIsOpen((prev) => !prev)
  const closeMenu = () => setIsOpen(false)

  // Klick außerhalb schließt Menü
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Route-Wechsel schließt Menü
  useEffect(() => {
    const handleRouteChange = () => setIsOpen(false)
    router.events.on('routeChangeStart', handleRouteChange)
    return () => {
      router.events.off('routeChangeStart', handleRouteChange)
    }
  }, [router.events])

  const handleProfileClick = () => {
    closeMenu()
    router.push('/dashboard/profile')
  }

  return (
    <div className="relative" ref={menuRef}>
      {/* Avatar Button */}
      <button
        type="button"
        onClick={toggleMenu}
        className="flex items-center justify-center w-9 h-9 rounded-full bg-gray-600 text-white hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-700 focus:ring-white"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <span className="text-sm font-semibold">
          {session ? avatarInitial : '👤'}
        </span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg overflow-hidden z-50"
          role="menu"
          aria-orientation="vertical"
        >
          {session ? (
            <>
              {/* Identity-Block: Klick führt zum Profil */}
              <button
                type="button"
                onClick={handleProfileClick}
                className="w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 focus:outline-none"
                role="menuitem"
              >
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {displayName}
                </p>
                {displayEmail && (
                  <p className="text-xs text-gray-500 truncate">
                    {displayEmail}
                  </p>
                )}
              </button>

              {/* Account-Teil */}
              <div className="py-1">
                <button
                  type="button"
                  className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                  role="menuitem"
                  onClick={() => {
                    closeMenu()
                    signOut({ callbackUrl: '/' })
                  }}
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Nicht eingeloggt */}
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-900">
                  Welcome
                </p>
                <p className="text-xs text-gray-500">
                  Sign in to track your CFA progress.
                </p>
              </div>
              <div className="py-1">
                <Link
                  href="/signin"
                  className="block w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  role="menuitem"
                  onClick={closeMenu}
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="block w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  role="menuitem"
                  onClick={closeMenu}
                >
                  Sign Up
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
