export interface ResumoTopicos {
  participantes: string[];
  necessidades: string[];
  propostas: string[];
  proximos_passos: string[];
  hotel_mencionado: string | null;
}

export interface Reuniao {
  id: string;
  audio_url: string;
  transcricao_crua: string;
  resumo_topicos: ResumoTopicos;
  hotel_nome: string | null;
  data_criacao: string;
}
