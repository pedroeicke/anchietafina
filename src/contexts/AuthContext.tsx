'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import type { Usuario } from '@/types/database'

interface AuthContextType {
    user: User | null
    usuario: Usuario | null
    loading: boolean
    signIn: (email: string, password: string) => Promise<{ error: string | null }>
    signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    usuario: null,
    loading: true,
    signIn: async () => ({ error: null }),
    signOut: async () => { },
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [usuario, setUsuario] = useState<Usuario | null>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    const fetchUsuario = useCallback(async (email: string) => {
        const { data } = await supabase
            .from('usuarios')
            .select('*')
            .eq('email', email)
            .eq('ativo', true)
            .single()
        setUsuario(data)
    }, [supabase])

    useEffect(() => {
        const getSession = async () => {
            const { data: { user: authUser } } = await supabase.auth.getUser()
            setUser(authUser)
            if (authUser?.email) {
                await fetchUsuario(authUser.email)
            }
            setLoading(false)
        }
        getSession()

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                const authUser = session?.user ?? null
                setUser(authUser)
                if (authUser?.email) {
                    await fetchUsuario(authUser.email)
                } else {
                    setUsuario(null)
                }
                setLoading(false)
            }
        )

        return () => subscription.unsubscribe()
    }, [fetchUsuario, supabase.auth])

    const signIn = async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) return { error: error.message }
        return { error: null }
    }

    const signOut = async () => {
        await supabase.auth.signOut()
        setUser(null)
        setUsuario(null)
    }

    return (
        <AuthContext.Provider value={{ user, usuario, loading, signIn, signOut }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
