'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import {
    DragDropContext,
    Droppable,
    Draggable,
    type DropResult,
} from '@hello-pangea/dnd'
import { Search, Star, Flame, Snowflake, Sun, Clock, X } from 'lucide-react'
import type { LeadCompleto, PipelineQuitacao, PipelineConsultoria } from '@/types/database'

type PipelineColumn = {
    etapa_id: number
    etapa_nome: string
    ordem: number
    cor: string
    total_leads: number
    leads_quentes: number
}

export default function PipelinePage() {
    const params = useParams()
    const tipo = params.tipo as string
    const router = useRouter()
    const supabase = createClient()
    const { usuario } = useAuth()

    const [columns, setColumns] = useState<PipelineColumn[]>([])
    const [leads, setLeads] = useState<LeadCompleto[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [filterTemp, setFilterTemp] = useState('')
    const [filterScore, setFilterScore] = useState('')

    // Move modal state
    const [moveModal, setMoveModal] = useState<{
        leadId: number
        leadNome: string
        fromEtapaId: number
        toEtapaId: number
        toEtapaNome: string
    } | null>(null)
    const [moveObs, setMoveObs] = useState('')
    const [moveSaving, setMoveSaving] = useState(false)

    const pipelineTitle = tipo === 'quitacao' ? 'Quitação' : 'Consultoria'
    const viewName = tipo === 'quitacao' ? 'vw_pipeline_quitacao' : 'vw_pipeline_consultoria'

    const loadData = useCallback(async () => {
        const [colRes, leadsRes] = await Promise.all([
            supabase.from(viewName).select('*').order('ordem'),
            supabase.from('vw_leads_completos').select('*').eq('pipeline', tipo as 'quitacao' | 'consultoria').order('score', { ascending: false }),
        ])

        if (colRes.data) {
            setColumns(colRes.data.map((c: PipelineQuitacao | PipelineConsultoria) => ({
                etapa_id: c.etapa_id!,
                etapa_nome: c.etapa_nome!,
                ordem: c.ordem!,
                cor: c.cor || '#6B7280',
                total_leads: c.total_leads || 0,
                leads_quentes: c.leads_quentes || 0,
            })))
        }
        setLeads(leadsRes.data || [])
        setLoading(false)
    }, [supabase, viewName, tipo])

    useEffect(() => {
        loadData()
    }, [loadData])

    const filteredLeads = leads.filter((l) => {
        if (search) {
            const s = search.toLowerCase()
            if (!l.nome?.toLowerCase().includes(s) && !l.telefone?.includes(s)) return false
        }
        if (filterTemp && l.temperatura !== filterTemp) return false
        if (filterScore && l.score !== parseInt(filterScore)) return false
        return true
    })

    const leadsInColumn = (etapaId: number) =>
        filteredLeads.filter((l) => l.etapa_id === etapaId)

    const onDragEnd = (result: DropResult) => {
        if (!result.destination) return
        const fromId = parseInt(result.source.droppableId)
        const toId = parseInt(result.destination.droppableId)
        if (fromId === toId) return

        const leadId = parseInt(result.draggableId)
        const lead = leads.find((l) => l.id === leadId)
        const toCol = columns.find((c) => c.etapa_id === toId)
        if (!lead || !toCol) return

        setMoveModal({
            leadId,
            leadNome: lead.nome || 'Lead sem nome',
            fromEtapaId: fromId,
            toEtapaId: toId,
            toEtapaNome: toCol.etapa_nome,
        })
    }

    const confirmMove = async () => {
        if (!moveModal || !moveObs.trim() || !usuario) return
        setMoveSaving(true)

        await supabase.from('movimentacoes').insert({
            lead_id: moveModal.leadId,
            etapa_anterior_id: moveModal.fromEtapaId,
            etapa_nova_id: moveModal.toEtapaId,
            observacao: moveObs.trim(),
            usuario_id: usuario.id,
        })

        await supabase.from('leads').update({ etapa_id: moveModal.toEtapaId }).eq('id', moveModal.leadId)

        await supabase.from('atividades').insert({
            lead_id: moveModal.leadId,
            usuario_id: usuario.id,
            tipo: 'sistema',
            descricao: `Lead movido para etapa "${moveModal.toEtapaNome}". Obs: ${moveObs.trim()}`,
        })

        setMoveModal(null)
        setMoveObs('')
        setMoveSaving(false)
        loadData()
    }

    const renderScore = (score: number | null) => {
        if (!score) return null
        return (
            <span className="stars" style={{ fontSize: '12px' }}>
                {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} size={12} fill={i <= score ? 'currentColor' : 'none'} className={i > score ? 'empty' : ''} />
                ))}
            </span>
        )
    }

    const renderTemp = (temp: string | null) => {
        if (!temp) return null
        const icons: Record<string, React.ReactNode> = {
            quente: <Flame size={14} className="temp-quente" />,
            morno: <Sun size={14} className="temp-morno" />,
            frio: <Snowflake size={14} className="temp-frio" />,
        }
        return icons[temp] || null
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div className="skeleton" style={{ height: 44, width: 300 }} />
                <div style={{ display: 'flex', gap: 'var(--space-4)', overflow: 'auto' }}>
                    {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ width: 300, height: 400, flexShrink: 0 }} />)}
                </div>
            </div>
        )
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', height: 'calc(100vh - 48px)' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: 'var(--font-xl)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                    Pipeline: {pipelineTitle}
                </h1>

                <div style={{ flex: 1, display: 'flex', gap: 'var(--space-3)', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 280 }}>
                        <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            className="input"
                            placeholder="Buscar lead..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ paddingLeft: 34 }}
                        />
                    </div>
                    <select className="select" value={filterTemp} onChange={(e) => setFilterTemp(e.target.value)} style={{ width: 140 }}>
                        <option value="">Temperatura</option>
                        <option value="quente">🔥 Quente</option>
                        <option value="morno">🌤️ Morno</option>
                        <option value="frio">❄️ Frio</option>
                    </select>
                    <select className="select" value={filterScore} onChange={(e) => setFilterScore(e.target.value)} style={{ width: 120 }}>
                        <option value="">Score</option>
                        {[5, 4, 3, 2, 1].map(s => <option key={s} value={s}>⭐ {s}</option>)}
                    </select>
                </div>
            </div>

            {/* Kanban Board */}
            <DragDropContext onDragEnd={onDragEnd}>
                <div style={{
                    display: 'flex',
                    gap: 'var(--space-3)',
                    flex: 1,
                    overflowX: 'auto',
                    paddingBottom: 'var(--space-4)',
                }}>
                    {columns.map((col) => {
                        const colLeads = leadsInColumn(col.etapa_id)
                        return (
                            <div key={col.etapa_id} style={{
                                minWidth: 280,
                                maxWidth: 320,
                                flex: '1 0 280px',
                                display: 'flex',
                                flexDirection: 'column',
                                borderRadius: 'var(--radius-lg)',
                                background: 'var(--bg-secondary)',
                                border: '1px solid var(--border-secondary)',
                            }}>
                                {/* Column header */}
                                <div style={{
                                    padding: 'var(--space-3) var(--space-4)',
                                    borderBottom: `2px solid ${col.cor}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                        <div style={{
                                            width: 10,
                                            height: 10,
                                            borderRadius: 'var(--radius-full)',
                                            background: col.cor,
                                        }} />
                                        <span style={{ fontWeight: 600, fontSize: 'var(--font-sm)' }}>
                                            {col.etapa_nome}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                                        <span className="badge badge-gray">{colLeads.length}</span>
                                        {col.leads_quentes > 0 && (
                                            <span className="badge badge-amber" title={`${col.leads_quentes} lead(s) quente(s)`}>
                                                🔥 {col.leads_quentes}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Column body */}
                                <Droppable droppableId={String(col.etapa_id)}>
                                    {(provided, snapshot) => (
                                        <div
                                            ref={provided.innerRef}
                                            {...provided.droppableProps}
                                            style={{
                                                flex: 1,
                                                padding: 'var(--space-2)',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 'var(--space-2)',
                                                overflowY: 'auto',
                                                minHeight: 100,
                                                background: snapshot.isDraggingOver ? 'rgba(59,130,246,0.05)' : 'transparent',
                                                transition: 'background var(--transition-fast)',
                                                borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
                                            }}
                                        >
                                            {colLeads.map((lead, index) => (
                                                <Draggable key={lead.id!} draggableId={String(lead.id)} index={index}>
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            onClick={() => router.push(`/lead/${lead.id}`)}
                                                            style={{
                                                                ...provided.draggableProps.style,
                                                                padding: 'var(--space-3)',
                                                                background: snapshot.isDragging ? 'var(--bg-hover)' : 'var(--bg-tertiary)',
                                                                border: '1px solid var(--border-primary)',
                                                                borderRadius: 'var(--radius-md)',
                                                                cursor: 'pointer',
                                                                transition: 'box-shadow var(--transition-fast)',
                                                                boxShadow: snapshot.isDragging ? 'var(--shadow-lg)' : 'none',
                                                            }}
                                                        >
                                                            <div style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                                marginBottom: 'var(--space-2)',
                                                            }}>
                                                                <span style={{
                                                                    fontWeight: 600,
                                                                    fontSize: 'var(--font-sm)',
                                                                    whiteSpace: 'nowrap',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    flex: 1,
                                                                }}>
                                                                    {lead.nome || 'Sem nome'}
                                                                </span>
                                                                {renderTemp(lead.temperatura)}
                                                            </div>

                                                            <div style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                            }}>
                                                                {renderScore(lead.score)}
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                                                    {lead.busca_apreensao && (
                                                                        <span title="Busca/Apreensão" style={{ fontSize: '12px' }}>⚠️</span>
                                                                    )}
                                                                    {lead.vendedor_nome && (
                                                                        <div className="avatar avatar-sm" title={lead.vendedor_nome}>
                                                                            {lead.vendedor_avatar
                                                                                ? <img src={lead.vendedor_avatar} alt="" />
                                                                                : lead.vendedor_nome[0]?.toUpperCase()
                                                                            }
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            {lead.valor_quitacao && (
                                                                <div style={{
                                                                    marginTop: 'var(--space-2)',
                                                                    fontSize: 'var(--font-xs)',
                                                                    color: 'var(--text-muted)',
                                                                }}>
                                                                    R$ {Number(lead.valor_quitacao).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                            {colLeads.length === 0 && (
                                                <div style={{
                                                    padding: 'var(--space-6)',
                                                    textAlign: 'center',
                                                    color: 'var(--text-muted)',
                                                    fontSize: 'var(--font-xs)',
                                                }}>
                                                    Nenhum lead
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </Droppable>
                            </div>
                        )
                    })}
                </div>
            </DragDropContext>

            {/* Move Modal */}
            {moveModal && (
                <div className="modal-overlay" onClick={() => { setMoveModal(null); setMoveObs('') }}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Mover Lead</h2>
                            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setMoveModal(null); setMoveObs('') }}>
                                <X size={18} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>
                                Movendo <strong>{moveModal.leadNome}</strong> para <strong>{moveModal.toEtapaNome}</strong>
                            </p>
                            <div className="form-group">
                                <label className="form-label">Observação *</label>
                                <textarea
                                    className="textarea"
                                    placeholder="Descreva o motivo da movimentação..."
                                    value={moveObs}
                                    onChange={(e) => setMoveObs(e.target.value)}
                                    autoFocus
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => { setMoveModal(null); setMoveObs('') }}>
                                Cancelar
                            </button>
                            <button
                                className="btn btn-primary"
                                disabled={!moveObs.trim() || moveSaving}
                                onClick={confirmMove}
                            >
                                {moveSaving ? 'Salvando...' : 'Confirmar'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
