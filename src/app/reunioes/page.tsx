import React from 'react';
import { Box, Container } from '@mui/material';
import { supabase } from '@/features/transcricao/services/supabaseClient';
import { ReunioesDashboard } from '@/features/transcricao/components/ReunioesDashboard';
import { Header } from '@/features/transcricao/components/Header';
import { Reuniao, ResumoTopicos } from '@/shared/types';

// Desabilita cache estático para que o painel sempre reflita novos dados
export const revalidate = 0;

async function getReunioes(): Promise<Reuniao[]> {
  try {
    const { data, error } = await supabase
      .from('reunioes')
      .select('*')
      .order('data_criacao', { ascending: false });

    if (error) {
      console.error('Erro ao carregar reuniões do Supabase no server-side:', error);
      return [];
    }

    if (!data) return [];

    return data.map((item: any) => ({
      id: item.id,
      audio_url: item.audio_url,
      transcricao_crua: item.transcricao_crua || '',
      resumo_topicos: (item.resumo_topicos || {}) as ResumoTopicos,
      hotel_nome: item.hotel_nome || null,
      data_criacao: item.data_criacao,
    }));
  } catch (err) {
    console.error('Falha na requisição server-side do Supabase:', err);
    return [];
  }
}

export default async function ReunioesPage() {
  const initialReunioes = await getReunioes();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'background.default' }}>
      {/* Estilos globais para formatação perfeita na exportação em PDF */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          /* Oculta completamente todos os elementos com a classe no-print */
          .no-print,
          header,
          footer,
          nav,
          audio,
          button,
          .MuiButton-root,
          .MuiIconButton-root,
          .MuiDrawer-root,
          .MuiAppBar-root {
            display: none !important;
            height: 0 !important;
            width: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            opacity: 0 !important;
            pointer-events: none !important;
          }

          /* Remove limitações de scroll e altura nos elementos ancestrais */
          body, html, main, #__next, .MuiBox-root, .MuiContainer-root {
            background-color: #FFFFFF !important;
            background: #FFFFFF !important;
            color: #000000 !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            overflow: visible !important;
            overflow-y: visible !important;
            display: block !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            position: static !important;
            box-shadow: none !important;
          }

          /* Faz com que os Grids do MUI fluam verticalmente de largura cheia */
          .MuiGrid-container, .MuiGrid-root {
            display: block !important;
            width: 100% !important;
            height: auto !important;
            position: static !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .MuiGrid-size-xs-12,
          .MuiGrid-size-md-6,
          .MuiGrid-size-md-3\\.5,
          .MuiGrid-size-md-8\\.5,
          .MuiGrid-size-md-12 {
            width: 100% !important;
            max-width: 100% !important;
            flex-basis: 100% !important;
            height: auto !important;
            position: static !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          /* O card de relatório ocupa toda a folha */
          .print-card, .MuiCard-root.print-card {
            box-shadow: none !important;
            border: none !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            overflow: visible !important;
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            position: static !important;
          }

          .MuiCardContent-root {
            overflow: visible !important;
            height: auto !important;
            max-height: none !important;
            padding: 0 !important;
          }

          /* Evita quebras de elementos no meio da linha */
          .MuiListItem-root {
            page-break-inside: avoid !important;
          }
        }
      `}} />

      {/* Header Corporativo HoGrow */}
      <Header />

      {/* Conteúdo do Dashboard */}
      <Container maxWidth="xl" sx={{ flexGrow: 1, py: 3, overflow: 'hidden' }}>
        <ReunioesDashboard initialReunioes={initialReunioes} />
      </Container>
    </Box>
  );
}
