'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import {
    ArrowLeft,
    Star,
    Flame,
    Sun,
    Snowflake,
    Phone,
    Mail,
    Building2,
    Car,
    FileText,
    Calendar,
    CheckCircle2,
    Plus,
    MoreHorizontal,
    Send,
    MessageCircle,
    AlarmClock,
    StickyNote,
    Users2,
    AlertTriangle,
    X,
    ChevronRight,
    Clock,
    Download,
    ArrowRightLeft,
    Trophy,
    XCircle,
    Ban,
    Edit3,
} from 'lucide-react'
import type {
    Lead,
    DadosFinanciamento,
    Atividade,
    Tarefa,
    Usuario,
    Etapa,
    MotivoFinalizacao,
    ContratoQuitacao,
} from '@/types/database'

type LeadFull = Lead & {
    dados_financiamento?: DadosFinanciamento
    atividades?: Atividade[]
    tarefas?: Tarefa[]
    arquivos?: { id: string; nome_arquivo: string; url: string; tipo: string }[]
}

export default function LeadDetailPage() {
    const params = useParams()
    const leadId = Number(params.id)
    const router = useRouter()
    const supabase = createClient()
    const { usuario } = useAuth()

    const [lead, setLead] = useState<Lead | null>(null)
    const [financiamento, setFinanciamento] = useState<DadosFinanciamento | null>(null)
    const [atividades, setAtividades] = useState<Atividade[]>([])
    const [tarefas, setTarefas] = useState<Tarefa[]>([])
    const [arquivos, setArquivos] = useState<{ id: string; nome_arquivo: string | null; url: string; tipo: string | null }[]>([])
    const [vendedor, setVendedor] = useState<Usuario | null>(null)
    const [etapa, setEtapa] = useState<Etapa | null>(null)
    const [loading, setLoading] = useState(true)

    // Modal states
    const [showActivityModal, setShowActivityModal] = useState(false)
    const [showTaskModal, setShowTaskModal] = useState(false)
    const [showTransferModal, setShowTransferModal] = useState(false)
    const [showFinalizeModal, setShowFinalizeModal] = useState<'ganho' | 'perdido' | 'cancelado' | null>(null)
    const [showActionsMenu, setShowActionsMenu] = useState(false)

    // Activity form
    const [actTipo, setActTipo] = useState<string>('nota')
    const [actDesc, setActDesc] = useState('')
    const [actSaving, setActSaving] = useState(false)

    // Task form
    const [taskDesc, setTaskDesc] = useState('')
    const [taskDate, setTaskDate] = useState('')
    const [taskTime, setTaskTime] = useState('')
    const [taskPrior, setTaskPrior] = useState<string>('media')
    const [taskAssign, setTaskAssign] = useState('')
    const [taskSaving, setTaskSaving] = useState(false)

    // Transfer
    const [vendedores, setVendedores] = useState<Usuario[]>([])
    const [transferTo, setTransferTo] = useState('')
    const [transferSaving, setTransferSaving] = useState(false)

    // Finalize form
    const [motivos, setMotivos] = useState<MotivoFinalizacao[]>([])
    const [finMotivo, setFinMotivo] = useState('')
    const [finObs, setFinObs] = useState('')
    const [finSaving, setFinSaving] = useState(false)

    // Etapas for move
    const [etapas, setEtapas] = useState<Etapa[]>([])
    const [showMoveModal, setShowMoveModal] = useState(false)
    const [moveToEtapa, setMoveToEtapa] = useState('')
    const [moveObs, setMoveObs] = useState('')
    const [moveSaving, setMoveSaving] = useState(false)

    const loadData = useCallback(async () => {
        const [leadRes, finRes, actRes, taskRes, archRes] = await Promise.all([
            supabase.from('leads').select('*').eq('id', leadId).single(),
            supabase.from('dados_financiamento').select('*').eq('lead_id', leadId).maybeSingle(),
            supabase.from('atividades').select('*').eq('lead_id', leadId).order('created_at', { ascending: false }),
            supabase.from('tarefas').select('*').eq('lead_id', leadId).order('data_vencimento', { ascending: true }),
            supabase.from('dados_financiamento_arquivos').select('*'),
        ])

        if (leadRes.data) {
            setLead(leadRes.data)
            if (leadRes.data.vendedor_responsavel_id) {
                const { data: v } = await supabase.from('usuarios').select('*').eq('id', leadRes.data.vendedor_responsavel_id).single()
                setVendedor(v)
            }
            if (leadRes.data.etapa_id) {
                const { data: e } = await supabase.from('etapas').select('*').eq('id', leadRes.data.etapa_id).single()
                setEtapa(e)
            }
        }
        setFinanciamento(finRes.data || null)
        setAtividades(actRes.data || [])
        setTarefas(taskRes.data || [])

        if (finRes.data) {
            const related = (archRes.data || []).filter(a => a.dados_financiamento_id === finRes.data!.id)
            setArquivos(related)
        }
        setLoading(false)
    }, [supabase, leadId])

    useEffect(() => {
        loadData()
    }, [loadData])

    const saveActivity = async () => {
        if (!actDesc.trim() || !usuario) return
        setActSaving(true)
        await supabase.from('atividades').insert({
            lead_id: leadId,
            usuario_id: usuario.id,
            tipo: actTipo as Atividade['tipo'],
            descricao: actDesc.trim(),
        })
        setShowActivityModal(false)
        setActDesc('')
        setActTipo('nota')
        setActSaving(false)
        loadData()
    }

    const saveTask = async () => {
        if (!taskDesc.trim() || !taskDate || !usuario) return
        setTaskSaving(true)
        await supabase.from('tarefas').insert({
            lead_id: leadId,
            criado_por_id: usuario.id,
            atribuido_para_id: taskAssign || usuario.id,
            descricao: taskDesc.trim(),
            data_vencimento: taskDate,
            hora_vencimento: taskTime || null,
            prioridade: taskPrior as Tarefa['prioridade'],
        })
        setShowTaskModal(false)
        setTaskDesc('')
        setTaskDate('')
        setTaskTime('')
        setTaskPrior('media')
        setTaskAssign('')
        setTaskSaving(false)
        loadData()
    }

    const completeTask = async (id: number) => {
        await supabase.from('tarefas').update({
            status: 'concluida',
            completed_at: new Date().toISOString(),
            completed_by_id: usuario?.id,
        }).eq('id', id)
        loadData()
    }

    const cancelTask = async (id: number) => {
        await supabase.from('tarefas').update({ status: 'cancelada' }).eq('id', id)
        loadData()
    }

    const openTransfer = async () => {
        const { data } = await supabase.from('usuarios').select('*').eq('ativo', true).eq('perfil', 'vendedor')
        setVendedores(data || [])
        setShowTransferModal(true)
        setShowActionsMenu(false)
    }

    const confirmTransfer = async () => {
        if (!transferTo || !usuario) return
        setTransferSaving(true)
        const newV = vendedores.find(v => v.id === transferTo)
        await supabase.from('leads').update({ vendedor_responsavel_id: transferTo }).eq('id', leadId)
        await supabase.from('atividades').insert({
            lead_id: leadId,
            usuario_id: usuario.id,
            tipo: 'sistema',
            descricao: `Lead transferido para ${newV?.nome || 'outro vendedor'}`,
        })
        setShowTransferModal(false)
        setTransferTo('')
        setTransferSaving(false)
        loadData()
    }

    const openFinalize = async (tipo: 'ganho' | 'perdido' | 'cancelado') => {
        if (tipo !== 'ganho') {
            const mTipo = tipo === 'perdido' ? 'perda' : 'cancelamento'
            const { data } = await supabase.from('motivos_finalizacao').select('*').eq('tipo', mTipo).eq('ativo', true)
            setMotivos(data || [])
        }
        setShowFinalizeModal(tipo)
        setShowActionsMenu(false)
    }

    const confirmFinalize = async () => {
        if (!usuario || !showFinalizeModal) return
        if (showFinalizeModal !== 'ganho' && !finMotivo) return
        setFinSaving(true)

        const updateData: Record<string, unknown> = {
            status_final: showFinalizeModal,
            data_finalizacao: new Date().toISOString(),
        }
        if (finMotivo) updateData.motivo_finalizacao_id = parseInt(finMotivo)
        if (finObs) updateData.observacao_finalizacao = finObs

        await supabase.from('leads').update(updateData).eq('id', leadId)

        await supabase.from('tarefas')
            .update({ status: 'cancelada' })
            .eq('lead_id', leadId)
            .eq('status', 'pendente')

        await supabase.from('atividades').insert({
            lead_id: leadId,
            usuario_id: usuario.id,
            tipo: 'sistema',
            descricao: `Lead finalizado como "${showFinalizeModal}". ${finObs ? 'Obs: ' + finObs : ''}`,
        })

        setShowFinalizeModal(null)
        setFinMotivo('')
        setFinObs('')
        setFinSaving(false)
        loadData()
    }

    const openMove = async () => {
        if (!lead?.pipeline) return
        const { data } = await supabase.from('etapas').select('*').eq('pipeline', lead.pipeline).eq('ativo', true).order('ordem')
        setEtapas(data || [])
        setShowMoveModal(true)
        setShowActionsMenu(false)
    }

    const confirmMove = async () => {
        if (!moveToEtapa || !moveObs.trim() || !usuario) return
        setMoveSaving(true)
        const toEtapa = etapas.find(e => e.id === parseInt(moveToEtapa))
        await supabase.from('movimentacoes').insert({
            lead_id: leadId,
            etapa_anterior_id: lead?.etapa_id || null,
            etapa_nova_id: parseInt(moveToEtapa),
            observacao: moveObs.trim(),
            usuario_id: usuario.id,
        })
        await supabase.from('leads').update({ etapa_id: parseInt(moveToEtapa) }).eq('id', leadId)
        await supabase.from('atividades').insert({
            lead_id: leadId,
            usuario_id: usuario.id,
            tipo: 'sistema',
            descricao: `Lead movido para etapa "${toEtapa?.nome}". Obs: ${moveObs.trim()}`,
        })
        setShowMoveModal(false)
        setMoveToEtapa('')
        setMoveObs('')
        setMoveSaving(false)
        loadData()
    }

    const openTaskModal = async () => {
        const { data } = await supabase.from('usuarios').select('*').eq('ativo', true)
        setVendedores(data || [])
        setShowTaskModal(true)
    }

    const activityIcon = (tipo: string) => {
        const icons: Record<string, React.ReactNode> = {
            ligacao: <Phone size={14} />,
            whatsapp: <MessageCircle size={14} />,
            email: <Mail size={14} />,
            reuniao: <Users2 size={14} />,
            nota: <StickyNote size={14} />,
            sistema: <AlarmClock size={14} />,
        }
        return icons[tipo] || <StickyNote size={14} />
    }

    const renderScore = (score: number | null) => {
        if (!score) return null
        return (
            <span className="stars">
                {[1, 2, 3, 4, 5].map(i => (
                    <Star key={i} size={16} fill={i <= score ? 'currentColor' : 'none'} className={i > score ? 'empty' : ''} />
                ))}
            </span>
        )
    }

    const renderTemp = (temp: string | null) => {
        if (!temp) return null
        const cfg: Record<string, { icon: React.ReactNode; label: string; cls: string }> = {
            quente: { icon: <Flame size={16} />, label: 'Quente', cls: 'temp-quente' },
            morno: { icon: <Sun size={16} />, label: 'Morno', cls: 'temp-morno' },
            frio: { icon: <Snowflake size={16} />, label: 'Frio', cls: 'temp-frio' },
        }
        const c = cfg[temp]
        if (!c) return null
        return <span className={c.cls} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 'var(--font-sm)' }}>{c.icon} {c.label}</span>
    }

    const formatDateTime = (d: string) => {
        return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })
    }
    const formatDate = (d: string) => new Date(d).toLocaleDateString('pt-BR')
    const formatCurrency = (v: number | null) => v != null ? `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '—'

    if (loading) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div className="skeleton" style={{ height: 32, width: 200 }} />
                <div className="skeleton" style={{ height: 80 }} />
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-4)' }}>
                    <div className="skeleton" style={{ height: 300 }} />
                    <div className="skeleton" style={{ height: 300 }} />
                </div>
            </div>
        )
    }

    if (!lead) {
        return (
            <div className="empty-state" style={{ minHeight: '60vh' }}>
                <AlertTriangle size={48} />
                <h2>Lead não encontrado</h2>
                <button className="btn btn-primary" onClick={() => router.back()}>Voltar</button>
            </div>
        )
    }

    const isClosed = !!lead.status_final

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)', maxWidth: 1100 }}>
            {/* Back nav */}
            <button className="btn btn-ghost" style={{ width: 'fit-content' }} onClick={() => router.back()}>
                <ArrowLeft size={18} /> Voltar
            </button>

            {/* Header */}
            <div className="card-elevated" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                        <h1 style={{ fontSize: 'var(--font-2xl)', fontWeight: 700 }}>
                            {lead.nome || 'Lead sem nome'}
                        </h1>
                        {etapa && (
                            <span className="badge" style={{
                                background: (etapa.cor || '#6B7280') + '22',
                                color: etapa.cor || 'var(--text-secondary)',
                            }}>
                                {etapa.nome}
                            </span>
                        )}
                        {isClosed && (
                            <span className={`badge ${lead.status_final === 'ganho' ? 'badge-emerald' : 'badge-red'}`}>
                                {lead.status_final === 'ganho' ? '✅ Ganho' : lead.status_final === 'perdido' ? '❌ Perdido' : '🚫 Cancelado'}
                            </span>
                        )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginTop: 'var(--space-2)', flexWrap: 'wrap' }}>
                        {renderScore(lead.score)}
                        {renderTemp(lead.temperatura)}
                        {lead.telefone && <span style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}><Phone size={14} /> {lead.telefone}</span>}
                        {lead.email && <span style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}><Mail size={14} /> {lead.email}</span>}
                    </div>
                </div>

                {!isClosed && (
                    <div className="dropdown" style={{ position: 'relative' }}>
                        <button className="btn btn-secondary" onClick={() => setShowActionsMenu(!showActionsMenu)}>
                            <MoreHorizontal size={18} /> Ações
                        </button>
                        {showActionsMenu && (
                            <div className="dropdown-menu">
                                <button className="dropdown-item" onClick={openMove}><ArrowRightLeft size={16} /> Mover Etapa</button>
                                <button className="dropdown-item" onClick={openTransfer}><Users2 size={16} /> Transferir</button>
                                <div className="dropdown-separator" />
                                <button className="dropdown-item" onClick={() => openFinalize('ganho')}><Trophy size={16} color="var(--emerald-400)" /> Marcar Ganho</button>
                                <button className="dropdown-item" onClick={() => openFinalize('perdido')}><XCircle size={16} color="var(--red-400)" /> Marcar Perdido</button>
                                <button className="dropdown-item" onClick={() => openFinalize('cancelado')}><Ban size={16} color="var(--gray-400)" /> Cancelar</button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Content grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', alignItems: 'start' }}>
                {/* Left: Financing + Files */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    {/* Financing */}
                    {financiamento && (
                        <div className="card-elevated">
                            <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600, marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <Car size={18} /> Dados do Financiamento
                            </h3>
                            {financiamento.busca_apreensao && (
                                <div style={{ padding: 'var(--space-2) var(--space-3)', background: 'var(--danger-muted)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-3)', fontSize: 'var(--font-sm)', color: 'var(--red-400)' }}>
                                    <AlertTriangle size={16} /> BUSCA E APREENSÃO
                                </div>
                            )}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
                                <InfoRow label="Banco" value={financiamento.banco} />
                                <InfoRow label="Contrato" value={financiamento.numero_contrato} />
                                <InfoRow label="Valor Original" value={formatCurrency(financiamento.valor_contrato_original)} />
                                <InfoRow label="Valor Quitação" value={formatCurrency(financiamento.valor_quitacao)} />
                                <InfoRow label="Valor Parcela" value={formatCurrency(financiamento.valor_parcela)} />
                                <InfoRow label="Desconto" value={financiamento.percentual_desconto ? `${financiamento.percentual_desconto}%` : '—'} />
                                <InfoRow label="Parcelas Pagas" value={financiamento.parcelas_pagas?.toString()} />
                                <InfoRow label="Parcelas Atraso" value={financiamento.parcelas_em_atraso?.toString()} />
                                <InfoRow label="Veículo" value={`${financiamento.veiculo_modelo || '—'} ${financiamento.veiculo_ano || ''}`} />
                                <InfoRow label="Placa" value={financiamento.veiculo_placa} />
                            </div>
                        </div>
                    )}

                    {/* Files */}
                    {arquivos.length > 0 && (
                        <div className="card-elevated">
                            <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600, marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <FileText size={18} /> Arquivos
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                                {arquivos.map(a => (
                                    <a key={a.id} href={a.url} target="_blank" rel="noopener" style={{
                                        display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
                                        padding: 'var(--space-2) var(--space-3)', background: 'var(--bg-tertiary)',
                                        borderRadius: 'var(--radius-md)', fontSize: 'var(--font-sm)',
                                        transition: 'background var(--transition-fast)',
                                    }}>
                                        <Download size={14} />
                                        <span style={{ flex: 1 }}>{a.nome_arquivo || 'Arquivo'}</span>
                                        <span style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>{a.tipo}</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Responsible */}
                    <div className="card-elevated">
                        <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
                            Responsável
                        </h3>
                        {vendedor ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                                <div className="avatar avatar-lg">
                                    {vendedor.avatar_url ? <img src={vendedor.avatar_url} alt="" /> : vendedor.nome[0]?.toUpperCase()}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600 }}>{vendedor.nome}</div>
                                    <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>{vendedor.email}</div>
                                </div>
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)' }}>Nenhum vendedor atribuído</p>
                        )}
                    </div>
                </div>

                {/* Right: Tasks + Activities */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    {/* Tasks */}
                    <div className="card-elevated">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
                            <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <Calendar size={18} /> Tarefas
                            </h3>
                            {!isClosed && (
                                <button className="btn btn-primary btn-sm" onClick={openTaskModal}>
                                    <Plus size={14} /> Nova
                                </button>
                            )}
                        </div>
                        {tarefas.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)', textAlign: 'center', padding: 'var(--space-4)' }}>Nenhuma tarefa</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                                {tarefas.map(t => {
                                    const isOverdue = t.status === 'pendente' && new Date(t.data_vencimento) < new Date(new Date().toDateString())
                                    return (
                                        <div key={t.id} style={{
                                            display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)',
                                            padding: 'var(--space-2) var(--space-3)',
                                            background: isOverdue ? 'var(--danger-muted)' : 'var(--bg-tertiary)',
                                            borderRadius: 'var(--radius-md)',
                                            opacity: t.status !== 'pendente' ? 0.5 : 1,
                                        }}>
                                            {t.status === 'pendente' && (
                                                <button onClick={() => completeTask(t.id)} className="btn btn-ghost btn-icon btn-sm" style={{ marginTop: 1, color: isOverdue ? 'var(--red-400)' : 'var(--text-muted)' }}>
                                                    <CheckCircle2 size={16} />
                                                </button>
                                            )}
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontSize: 'var(--font-sm)', fontWeight: 500, textDecoration: t.status !== 'pendente' ? 'line-through' : 'none' }}>
                                                    {t.descricao}
                                                </div>
                                                <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', display: 'flex', gap: 'var(--space-2)', marginTop: 2 }}>
                                                    <span className={`priority-${t.prioridade}`}>{t.prioridade}</span>
                                                    <span>{formatDate(t.data_vencimento)}</span>
                                                    {t.hora_vencimento && <span>{t.hora_vencimento.slice(0, 5)}</span>}
                                                </div>
                                            </div>
                                            {t.status === 'pendente' && (
                                                <button onClick={() => cancelTask(t.id)} className="btn btn-ghost btn-icon btn-sm" title="Cancelar">
                                                    <X size={14} />
                                                </button>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Activities */}
                    <div className="card-elevated">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
                            <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <Clock size={18} /> Histórico
                            </h3>
                            <button className="btn btn-secondary btn-sm" onClick={() => setShowActivityModal(true)}>
                                <Plus size={14} /> Registrar
                            </button>
                        </div>
                        {atividades.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)', textAlign: 'center', padding: 'var(--space-4)' }}>Nenhuma atividade registrada</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                                {atividades.map((a, i) => (
                                    <div key={a.id} style={{
                                        display: 'flex', gap: 'var(--space-3)',
                                        padding: 'var(--space-2) 0',
                                        borderBottom: i < atividades.length - 1 ? '1px solid var(--border-secondary)' : 'none',
                                    }}>
                                        <div style={{
                                            width: 28, height: 28, borderRadius: 'var(--radius-full)',
                                            background: a.tipo === 'sistema' ? 'rgba(100,116,139,0.2)' : 'rgba(59,130,246,0.15)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: a.tipo === 'sistema' ? 'var(--gray-400)' : 'var(--blue-400)',
                                            flexShrink: 0,
                                        }}>
                                            {activityIcon(a.tipo)}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: 'var(--font-sm)' }}>{a.descricao}</div>
                                            <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                                                {formatDateTime(a.created_at)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ---- MODALS ---- */}

            {/* Activity Modal */}
            {showActivityModal && (
                <div className="modal-overlay" onClick={() => setShowActivityModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Registrar Atividade</h2>
                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowActivityModal(false)}><X size={18} /></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Tipo</label>
                                <select className="select" value={actTipo} onChange={e => setActTipo(e.target.value)}>
                                    <option value="ligacao">📞 Ligação</option>
                                    <option value="whatsapp">💬 WhatsApp</option>
                                    <option value="email">✉️ E-mail</option>
                                    <option value="reuniao">🤝 Reunião</option>
                                    <option value="nota">📝 Nota</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Descrição *</label>
                                <textarea className="textarea" value={actDesc} onChange={e => setActDesc(e.target.value)} placeholder="O que aconteceu..." autoFocus />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowActivityModal(false)}>Cancelar</button>
                            <button className="btn btn-primary" disabled={!actDesc.trim() || actSaving} onClick={saveActivity}>
                                {actSaving ? 'Salvando...' : 'Salvar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Task Modal */}
            {showTaskModal && (
                <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
                        <div className="modal-header">
                            <h2>Nova Tarefa</h2>
                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowTaskModal(false)}><X size={18} /></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Descrição *</label>
                                <textarea className="textarea" value={taskDesc} onChange={e => setTaskDesc(e.target.value)} placeholder="O que precisa ser feito..." autoFocus />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
                                <div className="form-group">
                                    <label className="form-label">Data *</label>
                                    <input type="date" className="input" value={taskDate} onChange={e => setTaskDate(e.target.value)} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Hora</label>
                                    <input type="time" className="input" value={taskTime} onChange={e => setTaskTime(e.target.value)} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
                                <div className="form-group">
                                    <label className="form-label">Prioridade</label>
                                    <select className="select" value={taskPrior} onChange={e => setTaskPrior(e.target.value)}>
                                        <option value="alta">🔴 Alta</option>
                                        <option value="media">🟡 Média</option>
                                        <option value="baixa">🔵 Baixa</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Atribuir para</label>
                                    <select className="select" value={taskAssign} onChange={e => setTaskAssign(e.target.value)}>
                                        <option value="">Eu mesmo</option>
                                        {vendedores.map(v => <option key={v.id} value={v.id}>{v.nome}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>Cancelar</button>
                            <button className="btn btn-primary" disabled={!taskDesc.trim() || !taskDate || taskSaving} onClick={saveTask}>
                                {taskSaving ? 'Salvando...' : 'Criar Tarefa'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Transfer Modal */}
            {showTransferModal && (
                <div className="modal-overlay" onClick={() => setShowTransferModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Transferir Lead</h2>
                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowTransferModal(false)}><X size={18} /></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Novo Responsável</label>
                                <select className="select" value={transferTo} onChange={e => setTransferTo(e.target.value)}>
                                    <option value="">Selecione...</option>
                                    {vendedores.filter(v => v.id !== lead?.vendedor_responsavel_id).map(v => (
                                        <option key={v.id} value={v.id}>{v.nome}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowTransferModal(false)}>Cancelar</button>
                            <button className="btn btn-primary" disabled={!transferTo || transferSaving} onClick={confirmTransfer}>
                                {transferSaving ? 'Transferindo...' : 'Confirmar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Move Modal */}
            {showMoveModal && (
                <div className="modal-overlay" onClick={() => setShowMoveModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Mover Etapa</h2>
                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowMoveModal(false)}><X size={18} /></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Nova Etapa</label>
                                <select className="select" value={moveToEtapa} onChange={e => setMoveToEtapa(e.target.value)}>
                                    <option value="">Selecione...</option>
                                    {etapas.filter(e => e.id !== lead?.etapa_id).map(e => (
                                        <option key={e.id} value={e.id}>{e.nome}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Observação *</label>
                                <textarea className="textarea" value={moveObs} onChange={e => setMoveObs(e.target.value)} placeholder="Motivo da movimentação..." />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowMoveModal(false)}>Cancelar</button>
                            <button className="btn btn-primary" disabled={!moveToEtapa || !moveObs.trim() || moveSaving} onClick={confirmMove}>
                                {moveSaving ? 'Movendo...' : 'Confirmar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Finalize Modal */}
            {showFinalizeModal && (
                <div className="modal-overlay" onClick={() => { setShowFinalizeModal(null); setFinMotivo(''); setFinObs('') }}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>
                                {showFinalizeModal === 'ganho' ? '🏆 Marcar como Ganho' : showFinalizeModal === 'perdido' ? '❌ Marcar como Perdido' : '🚫 Cancelar Lead'}
                            </h2>
                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setShowFinalizeModal(null); setFinMotivo(''); setFinObs('') }}><X size={18} /></button>
                        </div>
                        <div className="modal-body">
                            {showFinalizeModal !== 'ganho' && (
                                <div className="form-group">
                                    <label className="form-label">Motivo *</label>
                                    <select className="select" value={finMotivo} onChange={e => setFinMotivo(e.target.value)}>
                                        <option value="">Selecione o motivo...</option>
                                        {motivos.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
                                    </select>
                                </div>
                            )}
                            <div className="form-group">
                                <label className="form-label">Observação</label>
                                <textarea className="textarea" value={finObs} onChange={e => setFinObs(e.target.value)} placeholder="Observações adicionais..." />
                            </div>
                            {showFinalizeModal === 'ganho' && (
                                <div style={{ padding: 'var(--space-3)', background: 'var(--success-muted)', borderRadius: 'var(--radius-md)', fontSize: 'var(--font-sm)', color: 'var(--emerald-400)' }}>
                                    ✅ O lead será marcado como ganho e todas as tarefas pendentes serão canceladas.
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => { setShowFinalizeModal(null); setFinMotivo(''); setFinObs('') }}>Cancelar</button>
                            <button
                                className={`btn ${showFinalizeModal === 'ganho' ? 'btn-primary' : 'btn-danger'}`}
                                disabled={finSaving || (showFinalizeModal !== 'ganho' && !finMotivo)}
                                onClick={confirmFinalize}
                            >
                                {finSaving ? 'Salvando...' : 'Confirmar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
    return (
        <div>
            <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)' }}>{label}</div>
            <div style={{ fontSize: 'var(--font-sm)', fontWeight: 500 }}>{value || '—'}</div>
        </div>
    )
}
