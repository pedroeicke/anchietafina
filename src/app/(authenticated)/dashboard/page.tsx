'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import {
    AlertTriangle,
    Clock,
    Phone,
    Flame,
    CheckCircle2,
    Kanban,
    Briefcase,
    ChevronRight,
    User,
} from 'lucide-react'
import type { TarefaHoje } from '@/types/database'

export default function DashboardPage() {
    const { usuario } = useAuth()
    const router = useRouter()
    const supabase = createClient()

    const [stats, setStats] = useState({ atrasadas: 0, hoje: 0, leads: 0, quentes: 0 })
    const [tarefas, setTarefas] = useState<TarefaHoje[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!usuario) return
        loadData()
    }, [usuario])

    const loadData = async () => {
        if (!usuario) return
        const uid = usuario.id

        const [atrasadasRes, hojeRes, leadsRes, quentesRes, tarefasRes] = await Promise.all([
            supabase.from('vw_tarefas_atrasadas').select('id', { count: 'exact', head: true }).eq('atribuido_para_id', uid),
            supabase.from('vw_tarefas_hoje').select('id', { count: 'exact', head: true }).eq('atribuido_para_id', uid),
            supabase.from('leads').select('id', { count: 'exact', head: true }).eq('vendedor_responsavel_id', uid).is('status_final', null),
            supabase.from('leads').select('id', { count: 'exact', head: true }).eq('temperatura', 'quente').is('status_final', null),
            supabase.from('vw_tarefas_hoje').select('*').eq('atribuido_para_id', uid).order('hora_vencimento', { ascending: true }),
        ])

        setStats({
            atrasadas: atrasadasRes.count || 0,
            hoje: hojeRes.count || 0,
            leads: leadsRes.count || 0,
            quentes: quentesRes.count || 0,
        })
        setTarefas(tarefasRes.data || [])
        setLoading(false)
    }

    const completeTarefa = async (id: number) => {
        await supabase.from('tarefas').update({
            status: 'concluida',
            completed_at: new Date().toISOString(),
            completed_by_id: usuario?.id,
        }).eq('id', id)
        loadData()
    }

    const getGreeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return 'Bom dia'
        if (hour < 18) return 'Boa tarde'
        return 'Boa noite'
    }

    const formatDate = () => {
        return new Date().toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
    }

    const statsCards = [
        { label: 'Tarefas Atrasadas', value: stats.atrasadas, icon: AlertTriangle, color: 'var(--red-400)', bg: 'var(--danger-muted)' },
        { label: 'Tarefas Hoje', value: stats.hoje, icon: Clock, color: 'var(--amber-400)', bg: 'var(--warning-muted)' },
        { label: 'Meus Leads', value: stats.leads, icon: Phone, color: 'var(--blue-400)', bg: 'rgba(59,130,246,0.15)' },
        { label: 'Leads Quentes', value: stats.quentes, icon: Flame, color: '#f97316', bg: 'rgba(249,115,22,0.15)' },
    ]

    if (loading) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                <div className="skeleton" style={{ height: 40, width: 300 }} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--space-4)' }}>
                    {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 100 }} />)}
                </div>
                <div className="skeleton" style={{ height: 300 }} />
            </div>
        )
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', maxWidth: 1100 }}>
            {/* Greeting */}
            <div>
                <h1 style={{ fontSize: 'var(--font-2xl)', fontWeight: 700 }}>
                    {getGreeting()}, {usuario?.nome?.split(' ')[0]}! 👋
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)', marginTop: 'var(--space-1)', textTransform: 'capitalize' }}>
                    {formatDate()}
                </p>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--space-4)' }}>
                {statsCards.map((card) => (
                    <div key={card.label} className="card-elevated" style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-4)',
                    }}>
                        <div style={{
                            width: 44,
                            height: 44,
                            borderRadius: 'var(--radius-lg)',
                            background: card.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}>
                            <card.icon size={22} color={card.color} />
                        </div>
                        <div>
                            <div style={{ fontSize: 'var(--font-2xl)', fontWeight: 700, lineHeight: 1 }}>
                                {card.value}
                            </div>
                            <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                                {card.label}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tasks */}
            <div className="card-elevated">
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 'var(--space-4)',
                }}>
                    <h2 style={{ fontSize: 'var(--font-lg)', fontWeight: 600 }}>
                        📋 Tarefas do Dia
                    </h2>
                    <span className="badge badge-blue">{tarefas.length} tarefas</span>
                </div>

                {tarefas.length === 0 ? (
                    <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                        <CheckCircle2 size={40} />
                        <p>Nenhuma tarefa para hoje. Bom trabalho! 🎉</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                        {tarefas.map((t) => {
                            const isOverdue = t.data_vencimento && new Date(t.data_vencimento) < new Date(new Date().toDateString())
                            return (
                                <div key={t.id} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--space-3)',
                                    padding: 'var(--space-3)',
                                    background: isOverdue ? 'var(--danger-muted)' : 'var(--bg-tertiary)',
                                    borderRadius: 'var(--radius-md)',
                                    cursor: 'pointer',
                                    transition: 'background var(--transition-fast)',
                                }} onClick={() => router.push(`/lead/${t.lead_id}`)}>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); completeTarefa(t.id!) }}
                                        className="btn btn-ghost btn-icon btn-sm"
                                        title="Concluir tarefa"
                                        style={{ color: isOverdue ? 'var(--red-400)' : 'var(--text-muted)' }}
                                    >
                                        <CheckCircle2 size={18} />
                                    </button>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{
                                            fontSize: 'var(--font-sm)',
                                            fontWeight: 500,
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                        }}>
                                            {t.descricao}
                                        </div>
                                        <div style={{
                                            fontSize: 'var(--font-xs)',
                                            color: 'var(--text-muted)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 'var(--space-2)',
                                        }}>
                                            <User size={12} /> {t.lead_nome || 'Lead sem nome'}
                                        </div>
                                    </div>
                                    <div style={{
                                        fontSize: 'var(--font-xs)',
                                        fontWeight: 600,
                                        color: isOverdue ? 'var(--red-400)' : 'var(--text-muted)',
                                        whiteSpace: 'nowrap',
                                    }}>
                                        {isOverdue ? '🔴 ATRASADA' : t.hora_vencimento?.slice(0, 5) || '—'}
                                    </div>
                                    <ChevronRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* Navigation buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                <button
                    className="card-elevated"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-3)',
                        cursor: 'pointer',
                        transition: 'border-color var(--transition-fast)',
                    }}
                    onClick={() => router.push('/pipeline/quitacao')}
                >
                    <Kanban size={24} color="var(--blue-400)" />
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 600, fontSize: 'var(--font-sm)' }}>Pipeline Quitação</div>
                        <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>Ver Kanban de quitação</div>
                    </div>
                    <ChevronRight size={18} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                </button>
                <button
                    className="card-elevated"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-3)',
                        cursor: 'pointer',
                        transition: 'border-color var(--transition-fast)',
                    }}
                    onClick={() => router.push('/pipeline/consultoria')}
                >
                    <Briefcase size={24} color="var(--emerald-400)" />
                    <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 600, fontSize: 'var(--font-sm)' }}>Pipeline Consultoria</div>
                        <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>Ver Kanban de consultoria</div>
                    </div>
                    <ChevronRight size={18} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                </button>
            </div>
        </div>
    )
}
