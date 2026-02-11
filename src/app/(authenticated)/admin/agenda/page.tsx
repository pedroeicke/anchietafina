'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import {
    ArrowLeft,
    AlertTriangle,
    Clock,
    CalendarDays,
    CheckCircle2,
    ChevronRight,
    User,
    Filter,
} from 'lucide-react'
import type { TarefaHoje, TarefaAtrasada, Tarefa, Usuario } from '@/types/database'

export default function AgendaPage() {
    const { usuario } = useAuth()
    const router = useRouter()
    const supabase = createClient()

    const [atrasadas, setAtrasadas] = useState<TarefaAtrasada[]>([])
    const [hoje, setHoje] = useState<TarefaHoje[]>([])
    const [proximas, setProximas] = useState<Tarefa[]>([])
    const [vendedores, setVendedores] = useState<Usuario[]>([])
    const [loading, setLoading] = useState(true)

    const [filterVendedor, setFilterVendedor] = useState('')
    const [filterPrioridade, setFilterPrioridade] = useState('')

    useEffect(() => {
        if (usuario?.perfil !== 'admin') {
            router.push('/dashboard')
            return
        }
        loadData()
    }, [usuario])

    const loadData = async () => {
        const [atRes, hojeRes, proxRes, vendRes] = await Promise.all([
            supabase.from('vw_tarefas_atrasadas').select('*').order('dias_atraso', { ascending: false }),
            supabase.from('vw_tarefas_hoje').select('*').order('hora_vencimento'),
            supabase.from('tarefas').select('*').eq('status', 'pendente').gt('data_vencimento', new Date().toISOString().split('T')[0]).order('data_vencimento').limit(50),
            supabase.from('usuarios').select('*').eq('ativo', true),
        ])
        setAtrasadas(atRes.data || [])
        setHoje(hojeRes.data || [])
        setProximas(proxRes.data || [])
        setVendedores(vendRes.data || [])
        setLoading(false)
    }

    const completeTask = async (id: number) => {
        await supabase.from('tarefas').update({
            status: 'concluida',
            completed_at: new Date().toISOString(),
            completed_by_id: usuario?.id,
        }).eq('id', id)
        loadData()
    }

    const filterFn = (item: { atribuido_para_id?: string | null; prioridade?: string | null }) => {
        if (filterVendedor && item.atribuido_para_id !== filterVendedor) return false
        if (filterPrioridade && item.prioridade !== filterPrioridade) return false
        return true
    }

    const filteredAtrasadas = atrasadas.filter(filterFn)
    const filteredHoje = hoje.filter(filterFn)
    const filteredProximas = proximas.filter(filterFn)

    const formatDate = (d: string) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

    if (loading) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div className="skeleton" style={{ height: 40, width: 300 }} />
                {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 200 }} />)}
            </div>
        )
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', maxWidth: 900 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <button className="btn btn-ghost" onClick={() => router.push('/admin')}>
                    <ArrowLeft size={18} />
                </button>
                <h1 style={{ fontSize: 'var(--font-xl)', fontWeight: 700 }}>Agenda da Equipe</h1>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', flexWrap: 'wrap' }}>
                <Filter size={16} style={{ color: 'var(--text-muted)' }} />
                <select className="select" value={filterVendedor} onChange={e => setFilterVendedor(e.target.value)} style={{ width: 200 }}>
                    <option value="">Todos vendedores</option>
                    {vendedores.map(v => <option key={v.id} value={v.id}>{v.nome}</option>)}
                </select>
                <select className="select" value={filterPrioridade} onChange={e => setFilterPrioridade(e.target.value)} style={{ width: 150 }}>
                    <option value="">Prioridade</option>
                    <option value="alta">🔴 Alta</option>
                    <option value="media">🟡 Média</option>
                    <option value="baixa">🔵 Baixa</option>
                </select>
            </div>

            {/* Overdue section */}
            {filteredAtrasadas.length > 0 && (
                <Section
                    title={`🔴 Atrasadas (${filteredAtrasadas.length})`}
                    titleColor="var(--red-400)"
                >
                    {filteredAtrasadas.map(t => (
                        <TaskRow
                            key={t.id}
                            descricao={t.descricao || ''}
                            leadNome={t.lead_nome}
                            assignee={t.atribuido_para_nome}
                            prioridade={t.prioridade}
                            dateLabel={`${t.dias_atraso}d atraso`}
                            dateLabelColor="var(--red-400)"
                            isOverdue
                            onComplete={() => completeTask(t.id!)}
                            onClick={() => router.push(`/lead/${t.lead_id}`)}
                        />
                    ))}
                </Section>
            )}

            {/* Today section */}
            <Section
                title={`🟡 Hoje (${filteredHoje.length})`}
                titleColor="var(--amber-400)"
            >
                {filteredHoje.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)', textAlign: 'center', padding: 'var(--space-4)' }}>
                        Nenhuma tarefa para hoje
                    </p>
                ) : (
                    filteredHoje.map(t => (
                        <TaskRow
                            key={t.id}
                            descricao={t.descricao || ''}
                            leadNome={t.lead_nome}
                            assignee={t.atribuido_para_nome}
                            prioridade={t.prioridade}
                            dateLabel={t.hora_vencimento?.slice(0, 5) || 'Hoje'}
                            dateLabelColor="var(--amber-400)"
                            onComplete={() => completeTask(t.id!)}
                            onClick={() => router.push(`/lead/${t.lead_id}`)}
                        />
                    ))
                )}
            </Section>

            {/* Upcoming section */}
            <Section
                title={`🔵 Próximos Dias (${filteredProximas.length})`}
                titleColor="var(--blue-400)"
            >
                {filteredProximas.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)', textAlign: 'center', padding: 'var(--space-4)' }}>
                        Nenhuma tarefa agendada
                    </p>
                ) : (
                    filteredProximas.map(t => {
                        const assignee = vendedores.find(v => v.id === t.atribuido_para_id)
                        return (
                            <TaskRow
                                key={t.id}
                                descricao={t.descricao}
                                assignee={assignee?.nome}
                                prioridade={t.prioridade}
                                dateLabel={formatDate(t.data_vencimento)}
                                dateLabelColor="var(--blue-400)"
                                onComplete={() => completeTask(t.id)}
                                onClick={() => router.push(`/lead/${t.lead_id}`)}
                            />
                        )
                    })
                )}
            </Section>
        </div>
    )
}

function Section({ title, titleColor, children }: { title: string; titleColor: string; children: React.ReactNode }) {
    return (
        <div className="card-elevated">
            <h2 style={{ fontSize: 'var(--font-lg)', fontWeight: 600, marginBottom: 'var(--space-3)', color: titleColor }}>
                {title}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {children}
            </div>
        </div>
    )
}

function TaskRow({
    descricao, leadNome, assignee, prioridade, dateLabel, dateLabelColor,
    isOverdue, onComplete, onClick,
}: {
    descricao: string
    leadNome?: string | null
    assignee?: string | null
    prioridade?: string | null
    dateLabel: string
    dateLabelColor: string
    isOverdue?: boolean
    onComplete: () => void
    onClick: () => void
}) {
    return (
        <div style={{
            display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
            padding: 'var(--space-3)', background: isOverdue ? 'var(--danger-muted)' : 'var(--bg-tertiary)',
            borderRadius: 'var(--radius-md)', cursor: 'pointer',
        }} onClick={onClick}>
            <button
                onClick={(e) => { e.stopPropagation(); onComplete() }}
                className="btn btn-ghost btn-icon btn-sm"
                style={{ color: isOverdue ? 'var(--red-400)' : 'var(--text-muted)' }}
            >
                <CheckCircle2 size={18} />
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 'var(--font-sm)', fontWeight: 500 }}>{descricao}</div>
                <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', display: 'flex', gap: 'var(--space-2)' }}>
                    {leadNome && <span>{leadNome}</span>}
                    {assignee && <><span>•</span><span>{assignee}</span></>}
                    {prioridade && <><span>•</span><span className={`priority-${prioridade}`}>{prioridade}</span></>}
                </div>
            </div>
            <span style={{ fontSize: 'var(--font-xs)', fontWeight: 600, color: dateLabelColor, whiteSpace: 'nowrap' }}>
                {dateLabel}
            </span>
            <ChevronRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        </div>
    )
}
