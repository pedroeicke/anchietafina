'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import {
    LayoutDashboard,
    Kanban,
    Users,
    Calendar,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Briefcase,
    FileText,
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/pipeline/quitacao', label: 'Quitação', icon: Kanban },
    { href: '/pipeline/consultoria', label: 'Consultoria', icon: Briefcase },
]

const adminItems = [
    { href: '/admin', label: 'Painel Admin', icon: Users },
    { href: '/admin/agenda', label: 'Agenda Equipe', icon: Calendar },
]

export default function Sidebar() {
    const pathname = usePathname()
    const { usuario, signOut } = useAuth()
    const [collapsed, setCollapsed] = useState(false)
    const isAdmin = usuario?.perfil === 'admin'

    const initials = usuario?.nome
        ?.split(' ')
        .map(n => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase() || '?'

    return (
        <aside style={{
            width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
            height: '100vh',
            background: 'var(--bg-secondary)',
            borderRight: '1px solid var(--border-secondary)',
            display: 'flex',
            flexDirection: 'column',
            position: 'fixed',
            left: 0,
            top: 0,
            zIndex: 40,
            transition: 'width var(--transition-slow)',
            overflow: 'hidden',
        }}>
            {/* Logo */}
            <div style={{
                padding: 'var(--space-4) var(--space-4)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                borderBottom: '1px solid var(--border-secondary)',
                height: 'var(--header-height)',
                flexShrink: 0,
            }}>
                <div style={{
                    width: 36,
                    height: 36,
                    background: 'linear-gradient(135deg, var(--blue-500), var(--blue-700))',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                }}>
                    <span style={{ fontSize: '16px', fontWeight: 800, color: 'white' }}>A</span>
                </div>
                {!collapsed && (
                    <div style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 700, fontSize: 'var(--font-sm)' }}>Anchieta</div>
                        <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>Financeira</div>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav style={{
                flex: 1,
                padding: 'var(--space-3)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-1)',
                overflowY: 'auto',
            }}>
                <div style={{
                    fontSize: 'var(--font-xs)',
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    padding: collapsed ? '0' : 'var(--space-2) var(--space-3)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    display: collapsed ? 'none' : 'block',
                }}>
                    Menu
                </div>

                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                    return (
                        <Link key={item.href} href={item.href}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-3)',
                                padding: collapsed ? 'var(--space-2)' : 'var(--space-2) var(--space-3)',
                                borderRadius: 'var(--radius-md)',
                                background: isActive ? 'rgba(59, 130, 246, 0.12)' : 'transparent',
                                color: isActive ? 'var(--blue-400)' : 'var(--text-secondary)',
                                transition: 'all var(--transition-fast)',
                                justifyContent: collapsed ? 'center' : 'flex-start',
                                fontSize: 'var(--font-sm)',
                                fontWeight: isActive ? 600 : 400,
                            }}>
                                <item.icon size={20} />
                                {!collapsed && item.label}
                            </div>
                        </Link>
                    )
                })}

                {isAdmin && (
                    <>
                        <div style={{
                            fontSize: 'var(--font-xs)',
                            fontWeight: 600,
                            color: 'var(--text-muted)',
                            padding: collapsed ? '0' : 'var(--space-2) var(--space-3)',
                            marginTop: 'var(--space-3)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            display: collapsed ? 'none' : 'block',
                        }}>
                            Admin
                        </div>
                        {adminItems.map((item) => {
                            const isActive = pathname === item.href
                            return (
                                <Link key={item.href} href={item.href}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--space-3)',
                                        padding: collapsed ? 'var(--space-2)' : 'var(--space-2) var(--space-3)',
                                        borderRadius: 'var(--radius-md)',
                                        background: isActive ? 'rgba(59, 130, 246, 0.12)' : 'transparent',
                                        color: isActive ? 'var(--blue-400)' : 'var(--text-secondary)',
                                        transition: 'all var(--transition-fast)',
                                        justifyContent: collapsed ? 'center' : 'flex-start',
                                        fontSize: 'var(--font-sm)',
                                        fontWeight: isActive ? 600 : 400,
                                    }}>
                                        <item.icon size={20} />
                                        {!collapsed && item.label}
                                    </div>
                                </Link>
                            )
                        })}
                    </>
                )}
            </nav>

            {/* User section + collapse */}
            <div style={{
                borderTop: '1px solid var(--border-secondary)',
                padding: 'var(--space-3)',
            }}>
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        gap: 'var(--space-2)',
                        width: '100%',
                        padding: 'var(--space-2)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--text-muted)',
                        fontSize: 'var(--font-xs)',
                        transition: 'background var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                    {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /> Recolher</>}
                </button>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-3)',
                    padding: 'var(--space-2)',
                    marginTop: 'var(--space-1)',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                }}>
                    <div className="avatar">
                        {usuario?.avatar_url ? <img src={usuario.avatar_url} alt="" /> : initials}
                    </div>
                    {!collapsed && (
                        <div style={{ flex: 1, overflow: 'hidden', minWidth: 0 }}>
                            <div style={{
                                fontSize: 'var(--font-sm)',
                                fontWeight: 500,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                            }}>
                                {usuario?.nome || 'Carregando...'}
                            </div>
                            <div style={{
                                fontSize: 'var(--font-xs)',
                                color: 'var(--text-muted)',
                            }}>
                                {usuario?.perfil === 'admin' ? 'Administrador' : 'Vendedor'}
                            </div>
                        </div>
                    )}
                    {!collapsed && (
                        <button
                            onClick={signOut}
                            className="btn btn-ghost btn-icon btn-sm"
                            title="Sair"
                        >
                            <LogOut size={16} />
                        </button>
                    )}
                </div>
            </div>
        </aside>
    )
}
