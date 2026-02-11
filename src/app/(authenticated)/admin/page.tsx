'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import {
    Users,
    TrendingUp,
    AlertTriangle,
    Phone,
    Flame,
    Trophy,
    XCircle,
    Calendar,
    ChevronRight,
} from 'lucide-react'
import type { MetricasVendedor, LeadsResumo, TarefaAtrasada } from '@/types/database'

export default function AdminPage() {
    const { usuario } = useAuth()
    const router = useRouter()
    const supabase = createClient()

    const [metricas, setMetricas] = useState<MetricasVendedor[]>([])
    const [resumo, setResumo] = useState<LeadsResumo[]>([])
    const [atrasadas, setAtrasadas] = useState<TarefaAtrasada[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (usuario?.perfil !== 'admin') {
            router.push('/dashboard')
            return
        }
        loadData()
    }, [usuario])

    const loadData = async () => {
        const [metRes, resRes, atRes] = await Promise.all([
            supabase.from('vw_metricas_vendedor').select('*'),
            supabase.from('vw_leads_resumo').select('*'),
            supabase.from('vw_tarefas_atrasadas').select('*').order('dias_atraso', { ascending: false }).limit(10),
        ])
        setMetricas(metRes.data || [])
        setResumo(resRes.data || [])
        setAtrasadas(atRes.data || [])
        setLoading(false)
    }

    const getStat = (field: string) => {
        const row = resumo.find(r => r.status === field)
        return { total: row?.total || 0, valor: row?.valor_total_potencial || 0 }
    }

    const formatCurrency = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`

    if (loading) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div className="skeleton" style={{ height: 40, width: 300 }} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
                    {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 90 }} />)}
                </div>
                <div className="skeleton" style={{ height: 300 }} />
            </div>
        )
    }

    const ativos = getStat('ativo')
    const ganhos = getStat('ganho')
    const perdidos = getStat('perdido')

    const totalAtrasadas = atrasadas.length

    const summaryCards = [
        { label: 'Leads Ativos', value: ativos.total, sub: formatCurrency(ativos.valor), icon: Phone, color: 'var(--blue-400)', bg: 'rgba(59,130,246,0.15)' },
        { label: 'Ganhos', value: ganhos.total, sub: formatCurrency(ganhos.valor), icon: Trophy, color: 'var(--emerald-400)', bg: 'var(--success-muted)' },
        { label: 'Perdidos', value: perdidos.total, sub: '', icon: XCircle, color: 'var(--red-400)', bg: 'var(--danger-muted)' },
        { label: 'Tarefas Atrasadas', value: totalAtrasadas, sub: 'equipe inteira', icon: AlertTriangle, color: 'var(--amber-400)', bg: 'var(--warning-muted)' },
    ]

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', maxWidth: 1100 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h1 style={{ fontSize: 'var(--font-2xl)', fontWeight: 700 }}>Painel Administrativo</h1>
                <button className="btn btn-secondary" onClick={() => router.push('/admin/agenda')}>
                    <Calendar size={18} /> Agenda da Equipe
                </button>
            </div>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--space-4)' }}>
                {summaryCards.map(card => (
                    <div key={card.label} className="card-elevated" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                        <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <card.icon size={22} color={card.color} />
                        </div>
                        <div>
                            <div style={{ fontSize: 'var(--font-2xl)', fontWeight: 700, lineHeight: 1 }}>{card.value}</div>
                            <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>{card.label}</div>
                            {card.sub && <div style={{ fontSize: 'var(--font-xs)', color: card.color }}>{card.sub}</div>}
                        </div>
                    </div>
                ))}
            </div>

            {/* Performance Table */}
            <div className="card-elevated">
                <h2 style={{ fontSize: 'var(--font-lg)', fontWeight: 600, marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <TrendingUp size={18} /> Performance dos Vendedores
                </h2>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Vendedor</th>
                                <th>Leads</th>
                                <th>Ativos</th>
                                <th>Ganhos</th>
                                <th>Perdidos</th>
                                <th>Conversão</th>
                                <th>Atrasadas</th>
                            </tr>
                        </thead>
                        <tbody>
                            {metricas.map(m => (
                                <tr key={m.vendedor_id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                            <div className="avatar avatar-sm">
                                                {m.avatar_url ? <img src={m.avatar_url} alt="" /> : (m.vendedor_nome?.[0] || '?')}
                                            </div>
                                            <span style={{ fontWeight: 500 }}>{m.vendedor_nome}</span>
                                        </div>
                                    </td>
                                    <td>{m.total_leads || 0}</td>
                                    <td>{m.leads_ativos || 0}</td>
                                    <td style={{ color: 'var(--emerald-400)', fontWeight: 600 }}>{m.leads_ganhos || 0}</td>
                                    <td style={{ color: 'var(--red-400)' }}>{m.leads_perdidos || 0}</td>
                                    <td>
                                        <span className={`badge ${(m.taxa_conversao || 0) >= 30 ? 'badge-emerald' : 'badge-gray'}`}>
                                            {(m.taxa_conversao || 0).toFixed(0)}%
                                        </span>
                                    </td>
                                    <td style={{ color: (m.tarefas_atrasadas || 0) > 0 ? 'var(--red-400)' : 'var(--text-muted)', fontWeight: (m.tarefas_atrasadas || 0) > 0 ? 600 : 400 }}>
                                        {m.tarefas_atrasadas || 0}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Overdue tasks alert */}
            {atrasadas.length > 0 && (
                <div className="card-elevated">
                    <h2 style={{ fontSize: 'var(--font-lg)', fontWeight: 600, marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--red-400)' }}>
                        <AlertTriangle size={18} /> Tarefas Atrasadas ({atrasadas.length})
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                        {atrasadas.map(t => (
                            <div key={t.id} style={{
                                display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                                padding: 'var(--space-3)', background: 'var(--danger-muted)',
                                borderRadius: 'var(--radius-md)', cursor: 'pointer',
                            }} onClick={() => router.push(`/lead/${t.lead_id}`)}>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 'var(--font-sm)', fontWeight: 500 }}>{t.descricao}</div>
                                    <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', display: 'flex', gap: 'var(--space-2)' }}>
                                        <span>{t.lead_nome || 'Lead'}</span>
                                        <span>•</span>
                                        <span>{t.atribuido_para_nome || '—'}</span>
                                        <span>•</span>
                                        <span style={{ color: 'var(--red-400)' }}>{t.dias_atraso}d atrasada</span>
                                    </div>
                                </div>
                                <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
