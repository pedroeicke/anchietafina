export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
    __InternalSupabase: {
        PostgrestVersion: "14.1"
    }
    public: {
        Tables: {
            api_keys: {
                Row: {
                    created_at: string
                    empresa_id: number
                    id: number
                    openai_api_key: string | null
                    updated_at: string
                    whatsapp_api_key: string | null
                    whatsapp_api_url: string | null
                }
                Insert: {
                    created_at?: string
                    empresa_id: number
                    id?: number
                    openai_api_key?: string | null
                    updated_at?: string
                    whatsapp_api_key?: string | null
                    whatsapp_api_url?: string | null
                }
                Update: {
                    created_at?: string
                    empresa_id?: number
                    id?: number
                    openai_api_key?: string | null
                    updated_at?: string
                    whatsapp_api_key?: string | null
                    whatsapp_api_url?: string | null
                }
                Relationships: []
            }
            atividades: {
                Row: {
                    created_at: string
                    descricao: string
                    id: number
                    lead_id: number
                    tipo: Database["public"]["Enums"]["tipo_atividade"]
                    usuario_id: string | null
                }
                Insert: {
                    created_at?: string
                    descricao: string
                    id?: number
                    lead_id: number
                    tipo: Database["public"]["Enums"]["tipo_atividade"]
                    usuario_id?: string | null
                }
                Update: {
                    created_at?: string
                    descricao?: string
                    id?: number
                    lead_id?: number
                    tipo?: Database["public"]["Enums"]["tipo_atividade"]
                    usuario_id?: string | null
                }
                Relationships: []
            }
            contratos_consultoria: {
                Row: {
                    created_at: string
                    data_fim: string | null
                    data_inicio: string
                    dia_vencimento: number | null
                    id: string
                    lead_id: number | null
                    motivo_cancelamento: string | null
                    status: Database["public"]["Enums"]["status_contrato_consultoria"]
                    valor_mensalidade: number
                }
                Insert: {
                    created_at?: string
                    data_fim?: string | null
                    data_inicio: string
                    dia_vencimento?: number | null
                    id?: string
                    lead_id?: number | null
                    motivo_cancelamento?: string | null
                    status?: Database["public"]["Enums"]["status_contrato_consultoria"]
                    valor_mensalidade: number
                }
                Update: {
                    created_at?: string
                    data_fim?: string | null
                    data_inicio?: string
                    dia_vencimento?: number | null
                    id?: string
                    lead_id?: number | null
                    motivo_cancelamento?: string | null
                    status?: Database["public"]["Enums"]["status_contrato_consultoria"]
                    valor_mensalidade?: number
                }
                Relationships: []
            }
            contratos_quitacao: {
                Row: {
                    comprovante_pagamento_url: string | null
                    comprovante_quitacao_url: string | null
                    created_at: string
                    data_aceite: string | null
                    data_pagamento_cliente: string | null
                    data_quitacao_banco: string | null
                    id: string
                    lead_id: number | null
                    percentual_anchieta: number | null
                    percentual_desconto: number | null
                    status: Database["public"]["Enums"]["status_contrato_quitacao"]
                    valor_comissao_anchieta: number | null
                    valor_desconto: number | null
                    valor_pago_cliente: number | null
                    valor_quitacao_banco: number | null
                }
                Insert: {
                    comprovante_pagamento_url?: string | null
                    comprovante_quitacao_url?: string | null
                    created_at?: string
                    data_aceite?: string | null
                    data_pagamento_cliente?: string | null
                    data_quitacao_banco?: string | null
                    id?: string
                    lead_id?: number | null
                    percentual_anchieta?: number | null
                    percentual_desconto?: number | null
                    status?: Database["public"]["Enums"]["status_contrato_quitacao"]
                    valor_comissao_anchieta?: number | null
                    valor_desconto?: number | null
                    valor_pago_cliente?: number | null
                    valor_quitacao_banco?: number | null
                }
                Update: {
                    comprovante_pagamento_url?: string | null
                    comprovante_quitacao_url?: string | null
                    created_at?: string
                    data_aceite?: string | null
                    data_pagamento_cliente?: string | null
                    data_quitacao_banco?: string | null
                    id?: string
                    lead_id?: number | null
                    percentual_anchieta?: number | null
                    percentual_desconto?: number | null
                    status?: Database["public"]["Enums"]["status_contrato_quitacao"]
                    valor_comissao_anchieta?: number | null
                    valor_desconto?: number | null
                    valor_pago_cliente?: number | null
                    valor_quitacao_banco?: number | null
                }
                Relationships: []
            }
            dados_financiamento: {
                Row: {
                    banco: string | null
                    busca_apreensao: boolean | null
                    created_at: string
                    id: string
                    lead_id: number | null
                    nome_mae: string | null
                    nome_pai: string | null
                    numero_contrato: string | null
                    observacoes: string | null
                    parcelas_em_aberto: number | null
                    parcelas_em_atraso: number | null
                    parcelas_pagas: number | null
                    parcelas_totais: number | null
                    percentual_desconto: number | null
                    updated_at: string
                    valor_contrato_original: number | null
                    valor_parcela: number | null
                    valor_quitacao: number | null
                    veiculo_ano: number | null
                    veiculo_modelo: string | null
                    veiculo_placa: string | null
                }
                Insert: {
                    banco?: string | null
                    busca_apreensao?: boolean | null
                    created_at?: string
                    id?: string
                    lead_id?: number | null
                    nome_mae?: string | null
                    nome_pai?: string | null
                    numero_contrato?: string | null
                    observacoes?: string | null
                    parcelas_em_aberto?: number | null
                    parcelas_em_atraso?: number | null
                    parcelas_pagas?: number | null
                    parcelas_totais?: number | null
                    percentual_desconto?: number | null
                    updated_at?: string
                    valor_contrato_original?: number | null
                    valor_parcela?: number | null
                    valor_quitacao?: number | null
                    veiculo_ano?: number | null
                    veiculo_modelo?: string | null
                    veiculo_placa?: string | null
                }
                Update: {
                    banco?: string | null
                    busca_apreensao?: boolean | null
                    created_at?: string
                    id?: string
                    lead_id?: number | null
                    nome_mae?: string | null
                    nome_pai?: string | null
                    numero_contrato?: string | null
                    observacoes?: string | null
                    parcelas_em_aberto?: number | null
                    parcelas_em_atraso?: number | null
                    parcelas_pagas?: number | null
                    parcelas_totais?: number | null
                    percentual_desconto?: number | null
                    updated_at?: string
                    valor_contrato_original?: number | null
                    valor_parcela?: number | null
                    valor_quitacao?: number | null
                    veiculo_ano?: number | null
                    veiculo_modelo?: string | null
                    veiculo_placa?: string | null
                }
                Relationships: []
            }
            dados_financiamento_arquivos: {
                Row: {
                    created_at: string
                    dados_financiamento_id: string | null
                    id: string
                    nome_arquivo: string | null
                    tipo: string | null
                    url: string
                }
                Insert: {
                    created_at?: string
                    dados_financiamento_id?: string | null
                    id?: string
                    nome_arquivo?: string | null
                    tipo?: string | null
                    url: string
                }
                Update: {
                    created_at?: string
                    dados_financiamento_id?: string | null
                    id?: string
                    nome_arquivo?: string | null
                    tipo?: string | null
                    url?: string
                }
                Relationships: []
            }
            empresa: {
                Row: {
                    ativo: boolean
                    created_at: string
                    id: number
                    instancia_whatsapp: string | null
                    nome: string
                    telefone_principal: string | null
                }
                Insert: {
                    ativo?: boolean
                    created_at?: string
                    id?: number
                    instancia_whatsapp?: string | null
                    nome: string
                    telefone_principal?: string | null
                }
                Update: {
                    ativo?: boolean
                    created_at?: string
                    id?: number
                    instancia_whatsapp?: string | null
                    nome?: string
                    telefone_principal?: string | null
                }
                Relationships: []
            }
            etapas: {
                Row: {
                    ativo: boolean
                    cor: string | null
                    id: number
                    nome: string
                    ordem: number
                    pipeline: Database["public"]["Enums"]["pipeline_tipo"]
                }
                Insert: {
                    ativo?: boolean
                    cor?: string | null
                    id?: number
                    nome: string
                    ordem: number
                    pipeline: Database["public"]["Enums"]["pipeline_tipo"]
                }
                Update: {
                    ativo?: boolean
                    cor?: string | null
                    id?: number
                    nome?: string
                    ordem?: number
                    pipeline?: Database["public"]["Enums"]["pipeline_tipo"]
                }
                Relationships: []
            }
            leads: {
                Row: {
                    agendado: boolean
                    chat_id: string | null
                    conversation_id: string | null
                    created_at: string
                    data_finalizacao: string | null
                    email: string | null
                    empresa_id: number | null
                    etapa_id: number | null
                    id: number
                    mensagem_agregada: string | null
                    motivo_finalizacao_id: number | null
                    nome: string | null
                    observacao_finalizacao: string | null
                    origem: string | null
                    pipeline: Database["public"]["Enums"]["pipeline_tipo"] | null
                    score: number | null
                    status_final: Database["public"]["Enums"]["status_final_lead"] | null
                    telefone: string | null
                    temperatura: Database["public"]["Enums"]["temperatura_lead"] | null
                    ultimo_chat_id: number | null
                    updated_at: string
                    vendedor_responsavel_id: string | null
                }
                Insert: {
                    agendado?: boolean
                    chat_id?: string | null
                    conversation_id?: string | null
                    created_at?: string
                    data_finalizacao?: string | null
                    email?: string | null
                    empresa_id?: number | null
                    etapa_id?: number | null
                    id?: number
                    mensagem_agregada?: string | null
                    motivo_finalizacao_id?: number | null
                    nome?: string | null
                    observacao_finalizacao?: string | null
                    origem?: string | null
                    pipeline?: Database["public"]["Enums"]["pipeline_tipo"] | null
                    score?: number | null
                    status_final?: Database["public"]["Enums"]["status_final_lead"] | null
                    telefone?: string | null
                    temperatura?: Database["public"]["Enums"]["temperatura_lead"] | null
                    ultimo_chat_id?: number | null
                    updated_at?: string
                    vendedor_responsavel_id?: string | null
                }
                Update: {
                    agendado?: boolean
                    chat_id?: string | null
                    conversation_id?: string | null
                    created_at?: string
                    data_finalizacao?: string | null
                    email?: string | null
                    empresa_id?: number | null
                    etapa_id?: number | null
                    id?: number
                    mensagem_agregada?: string | null
                    motivo_finalizacao_id?: number | null
                    nome?: string | null
                    observacao_finalizacao?: string | null
                    origem?: string | null
                    pipeline?: Database["public"]["Enums"]["pipeline_tipo"] | null
                    score?: number | null
                    status_final?: Database["public"]["Enums"]["status_final_lead"] | null
                    telefone?: string | null
                    temperatura?: Database["public"]["Enums"]["temperatura_lead"] | null
                    ultimo_chat_id?: number | null
                    updated_at?: string
                    vendedor_responsavel_id?: string | null
                }
                Relationships: []
            }
            motivos_finalizacao: {
                Row: {
                    ativo: boolean
                    id: number
                    nome: string
                    tipo: Database["public"]["Enums"]["tipo_motivo_finalizacao"]
                }
                Insert: {
                    ativo?: boolean
                    id?: number
                    nome: string
                    tipo: Database["public"]["Enums"]["tipo_motivo_finalizacao"]
                }
                Update: {
                    ativo?: boolean
                    id?: number
                    nome?: string
                    tipo?: Database["public"]["Enums"]["tipo_motivo_finalizacao"]
                }
                Relationships: []
            }
            movimentacoes: {
                Row: {
                    created_at: string
                    etapa_anterior_id: number | null
                    etapa_nova_id: number
                    id: number
                    lead_id: number
                    observacao: string
                    usuario_id: string | null
                }
                Insert: {
                    created_at?: string
                    etapa_anterior_id?: number | null
                    etapa_nova_id: number
                    id?: number
                    lead_id: number
                    observacao: string
                    usuario_id?: string | null
                }
                Update: {
                    created_at?: string
                    etapa_anterior_id?: number | null
                    etapa_nova_id?: number
                    id?: number
                    lead_id?: number
                    observacao?: string
                    usuario_id?: string | null
                }
                Relationships: []
            }
            tarefas: {
                Row: {
                    atribuido_para_id: string | null
                    completed_at: string | null
                    completed_by_id: string | null
                    created_at: string
                    criado_por_id: string | null
                    data_vencimento: string
                    descricao: string
                    hora_vencimento: string | null
                    id: number
                    lead_id: number
                    prioridade: Database["public"]["Enums"]["prioridade_tarefa"]
                    status: Database["public"]["Enums"]["status_tarefa"]
                }
                Insert: {
                    atribuido_para_id?: string | null
                    completed_at?: string | null
                    completed_by_id?: string | null
                    created_at?: string
                    criado_por_id?: string | null
                    data_vencimento: string
                    descricao: string
                    hora_vencimento?: string | null
                    id?: number
                    lead_id: number
                    prioridade?: Database["public"]["Enums"]["prioridade_tarefa"]
                    status?: Database["public"]["Enums"]["status_tarefa"]
                }
                Update: {
                    atribuido_para_id?: string | null
                    completed_at?: string | null
                    completed_by_id?: string | null
                    created_at?: string
                    criado_por_id?: string | null
                    data_vencimento?: string
                    descricao?: string
                    hora_vencimento?: string | null
                    id?: number
                    lead_id?: number
                    prioridade?: Database["public"]["Enums"]["prioridade_tarefa"]
                    status?: Database["public"]["Enums"]["status_tarefa"]
                }
                Relationships: []
            }
            usuarios: {
                Row: {
                    ativo: boolean
                    avatar_url: string | null
                    created_at: string
                    email: string
                    empresa_id: number | null
                    id: string
                    nome: string
                    perfil: Database["public"]["Enums"]["perfil_usuario"]
                    telefone: string | null
                }
                Insert: {
                    ativo?: boolean
                    avatar_url?: string | null
                    created_at?: string
                    email: string
                    empresa_id?: number | null
                    id?: string
                    nome: string
                    perfil?: Database["public"]["Enums"]["perfil_usuario"]
                    telefone?: string | null
                }
                Update: {
                    ativo?: boolean
                    avatar_url?: string | null
                    created_at?: string
                    email?: string
                    empresa_id?: number | null
                    id?: string
                    nome?: string
                    perfil?: Database["public"]["Enums"]["perfil_usuario"]
                    telefone?: string | null
                }
                Relationships: []
            }
        }
        Views: {
            vw_leads_completos: {
                Row: {
                    agendado: boolean | null
                    banco: string | null
                    busca_apreensao: boolean | null
                    chat_id: string | null
                    conversation_id: string | null
                    created_at: string | null
                    data_finalizacao: string | null
                    email: string | null
                    empresa_id: number | null
                    etapa_id: number | null
                    etapa_nome: string | null
                    etapa_ordem: number | null
                    id: number | null
                    mensagem_agregada: string | null
                    motivo_finalizacao_id: number | null
                    nome: string | null
                    observacao_finalizacao: string | null
                    origem: string | null
                    parcelas_em_atraso: number | null
                    pipeline: Database["public"]["Enums"]["pipeline_tipo"] | null
                    score: number | null
                    status_final: Database["public"]["Enums"]["status_final_lead"] | null
                    telefone: string | null
                    temperatura: Database["public"]["Enums"]["temperatura_lead"] | null
                    ultimo_chat_id: number | null
                    updated_at: string | null
                    valor_quitacao: number | null
                    veiculo_modelo: string | null
                    vendedor_avatar: string | null
                    vendedor_nome: string | null
                    vendedor_responsavel_id: string | null
                }
                Relationships: []
            }
            vw_leads_resumo: {
                Row: {
                    status: string | null
                    total: number | null
                    valor_total_potencial: number | null
                }
                Relationships: []
            }
            vw_metricas_vendedor: {
                Row: {
                    avatar_url: string | null
                    leads_ativos: number | null
                    leads_ganhos: number | null
                    leads_perdidos: number | null
                    tarefas_atrasadas: number | null
                    taxa_conversao: number | null
                    total_leads: number | null
                    vendedor_id: string | null
                    vendedor_nome: string | null
                }
                Relationships: []
            }
            vw_pipeline_consultoria: {
                Row: {
                    cor: string | null
                    etapa_id: number | null
                    etapa_nome: string | null
                    leads_quentes: number | null
                    ordem: number | null
                    total_leads: number | null
                }
                Relationships: []
            }
            vw_pipeline_quitacao: {
                Row: {
                    cor: string | null
                    etapa_id: number | null
                    etapa_nome: string | null
                    leads_quentes: number | null
                    leads_score_5: number | null
                    ordem: number | null
                    total_leads: number | null
                }
                Relationships: []
            }
            vw_tarefas_atrasadas: {
                Row: {
                    atribuido_para_id: string | null
                    atribuido_para_nome: string | null
                    completed_at: string | null
                    completed_by_id: string | null
                    created_at: string | null
                    criado_por_id: string | null
                    data_vencimento: string | null
                    descricao: string | null
                    dias_atraso: number | null
                    hora_vencimento: string | null
                    id: number | null
                    lead_id: number | null
                    lead_nome: string | null
                    lead_telefone: string | null
                    prioridade: Database["public"]["Enums"]["prioridade_tarefa"] | null
                    status: Database["public"]["Enums"]["status_tarefa"] | null
                }
                Relationships: []
            }
            vw_tarefas_hoje: {
                Row: {
                    atribuido_para_id: string | null
                    atribuido_para_nome: string | null
                    completed_at: string | null
                    completed_by_id: string | null
                    created_at: string | null
                    criado_por_id: string | null
                    data_vencimento: string | null
                    descricao: string | null
                    hora_vencimento: string | null
                    id: number | null
                    lead_id: number | null
                    lead_nome: string | null
                    lead_score: number | null
                    lead_telefone: string | null
                    prioridade: Database["public"]["Enums"]["prioridade_tarefa"] | null
                    status: Database["public"]["Enums"]["status_tarefa"] | null
                }
                Relationships: []
            }
        }
        Functions: {
            buscar_contrato: {
                Args: { p_chat_id?: string; p_lead_id?: number; p_telefone?: string }
                Returns: Json
            }
        }
        Enums: {
            direcao_mensagem: "entrada" | "saida"
            perfil_usuario: "admin" | "vendedor"
            pipeline_tipo: "quitacao" | "consultoria"
            prioridade_tarefa: "alta" | "media" | "baixa"
            status_contrato_consultoria: "ativo" | "cancelado" | "finalizado"
            status_contrato_quitacao: "pendente" | "pago" | "quitado" | "cancelado"
            status_final_lead: "ganho" | "perdido" | "cancelado"
            status_parcela: "pendente" | "paga" | "atrasada" | "cancelada"
            status_tarefa: "pendente" | "concluida" | "cancelada"
            temperatura_lead: "quente" | "morno" | "frio"
            tipo_atividade: "ligacao" | "whatsapp" | "email" | "reuniao" | "nota" | "sistema"
            tipo_motivo_finalizacao: "perda" | "cancelamento"
        }
        CompositeTypes: {
            [_ in never]: never
        }
    }
}

// Convenience types
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Views<T extends keyof Database['public']['Views']> = Database['public']['Views'][T]['Row']
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T]
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']

// Domain aliases
export type Usuario = Tables<'usuarios'>
export type Lead = Tables<'leads'>
export type Etapa = Tables<'etapas'>
export type Atividade = Tables<'atividades'>
export type Tarefa = Tables<'tarefas'>
export type Movimentacao = Tables<'movimentacoes'>
export type MotivoFinalizacao = Tables<'motivos_finalizacao'>
export type ContratoQuitacao = Tables<'contratos_quitacao'>
export type DadosFinanciamento = Tables<'dados_financiamento'>

export type LeadCompleto = Views<'vw_leads_completos'>
export type TarefaHoje = Views<'vw_tarefas_hoje'>
export type TarefaAtrasada = Views<'vw_tarefas_atrasadas'>
export type PipelineQuitacao = Views<'vw_pipeline_quitacao'>
export type PipelineConsultoria = Views<'vw_pipeline_consultoria'>
export type MetricasVendedor = Views<'vw_metricas_vendedor'>
export type LeadsResumo = Views<'vw_leads_resumo'>
