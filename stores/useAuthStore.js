// File created by FDC - DIFA HS25
// stores/useAuthStore.js

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { supabaseAuth } from '../lib/supabaseClient'

// ---------------------------------
// Initial State
// ---------------------------------
const initialState = {
  user: null,
  profile: null,

  status: 'idle', // 'idle' | 'checking' | 'authenticated' | 'unauthenticated'
  error: null,

  isProfileUpdating: false,
}

// ---------------------------------
// Helper Functions (Supabase I/O)
// ---------------------------------

async function loadCurrentUser() {
  const { data, error } = await supabaseAuth.auth.getUser()
  if (error) throw error
  return data.user ?? null
}

async function loadProfile(userId) {
  const { data, error } = await supabaseAuth
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}

function normalizeErrorMessage(error, fallback) {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && 'message' in error) return error.message
  return fallback
}

// ---------------------------------
// Store (JS Version)
// ---------------------------------

export const useAuthStore = create(
  devtools(
    (set, get) => ({
      // --- State ---
      ...initialState,

      // -----------------------------
      // Sync Actions
      // -----------------------------

      reset: () => set(initialState),

      setUser: (user) =>
        set((state) => ({
          ...state,
          user,
          ...(user ? {} : { profile: null, status: 'unauthenticated' }),
        })),

      setProfile: (profile) =>
        set((state) => ({
          ...state,
          profile,
        })),

      // -----------------------------
      // Async Actions
      // -----------------------------

      // 1) App-Start: Session + Profil holen
      initAuth: async () => {
        set((state) => ({
          ...state,
          status: 'checking',
          error: null,
        }))

        try {
          const user = await loadCurrentUser()

          if (!user) {
            set({
              ...initialState,
              status: 'unauthenticated',
            })
            return { ok: true }
          }

          const profile = await loadProfile(user.id)

          set((state) => ({
            ...state,
            user,
            profile,
            status: 'authenticated',
            error: null,
          }))

          return { ok: true }
        } catch (error) {
          const message = normalizeErrorMessage(error, 'Failed to initialize auth')
          set({
            ...initialState,
            status: 'unauthenticated',
            error: message,
          })
          return { ok: false, error }
        }
      },

      // 2) Login
      login: async (email, password) => {
        set((state) => ({
          ...state,
          status: 'checking',
          error: null,
        }))

        try {
          const { error } = await supabaseAuth.auth.signInWithPassword({
            email,
            password,
          })

          if (error) throw error

          const result = await get().initAuth()
          return result.ok ? { ok: true } : { ok: false, error: result.error }
        } catch (error) {
          const message = normalizeErrorMessage(error, 'Login failed')
          set({
            ...initialState,
            status: 'unauthenticated',
            error: message,
          })
          return { ok: false, error }
        }
      },

      // 3) Logout
      logout: async () => {
        set((state) => ({
          ...state,
          status: 'checking',
          error: null,
        }))

        try {
          const { error } = await supabaseAuth.auth.signOut()
          if (error) throw error

          set({
            ...initialState,
            status: 'unauthenticated',
          })

          return { ok: true }
        } catch (error) {
          const message = normalizeErrorMessage(error, 'Logout failed')
          set((state) => ({
            ...state,
            status: 'unauthenticated',
            error: message,
          }))
          return { ok: false, error }
        }
      },

      // 4) Profil updaten
      updateProfile: async (updates) => {
        const { user, profile } = get()

        if (!user) {
          const error = new Error('No user logged in')
          set({ error: error.message })
          return { ok: false, error }
        }

        set((state) => ({
          ...state,
          isProfileUpdating: true,
          error: null,
        }))

        try {
          const current = profile ?? {}
          const { data, error } = await supabaseAuth
            .from('profiles')
            .upsert({ ...current, ...updates, id: user.id })
            .select()
            .single()

          if (error) throw error

          set({
            profile: data,
            isProfileUpdating: false,
            error: null,
          })

          return { ok: true, data }
        } catch (error) {
          const message = normalizeErrorMessage(error, 'Update profile failed')
          set({
            isProfileUpdating: false,
            error: message,
          })
          return { ok: false, error }
        }
      },

      // 5) Profil nachladen
      fetchProfile: async (userId) => {
        if (!userId) {
          const error = new Error('No userId')
          set({ error: error.message })
          return { ok: false, error }
        }

        try {
          const profile = await loadProfile(userId)

          set((state) => ({
            ...state,
            profile,
          }))

          return { ok: true, data: profile }
        } catch (error) {
          const message = normalizeErrorMessage(error, 'Fetch profile failed')
          set({
            profile: null,
            error: message,
          })
          return { ok: false, error }
        }
      },
    }),
    { name: 'auth-store' }
  )
)