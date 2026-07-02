'use client';
import React, { useState } from 'react';
import { Grid, Box, Typography, Paper, useTheme, useMediaQuery, Drawer, IconButton } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import HeadsetIcon from '@mui/icons-material/Headset';
import { Reuniao, ResumoTopicos } from '../../../shared/types';
import { AudioUploader } from './AudioUploader';
import { TranscriptionEditor } from './TranscriptionEditor';
import { TopicSummary } from './TopicSummary';
import { ReunioesHistoryList, getHotelDisplayNome } from './ReunioesHistoryList';
import { useAudioUpload } from '../hooks/useAudioUpload';
import { useTranscription } from '../hooks/useTranscription';

export interface ReunioesDashboardProps {
  initialReunioes: Reuniao[];
}

export function ReunioesDashboard({ initialReunioes }: ReunioesDashboardProps) {
  const [reunioes, setReunioes] = useState<Reuniao[]>(initialReunioes);
  const [selectedReuniao, setSelectedReuniao] = useState<Reuniao | null>(null);
  const [isUploadingNew, setIsUploadingNew] = useState(initialReunioes.length === 0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const { uploadAudio, uploading, error: uploadError, audioUrl, resetUpload } = useAudioUpload();
  const {
    processAudio,
    processing,
    error: transcriptionError,
    updateTranscriptionCrua,
    updateHotelNome,
    updateResumoTopicos,
    deleteReuniao,
    resetTranscription,
  } = useTranscription();

  const handleFileSelect = async (file: File) => {
    const url = await uploadAudio(file);
    if (url) {
      const novaReuniao = await processAudio(url);
      if (novaReuniao) {
        setReunioes((prev) => [novaReuniao, ...prev]);
        setSelectedReuniao(novaReuniao);
        setIsUploadingNew(false);
      }
    }
  };

  const handleSaveTranscription = async (newText: string): Promise<boolean> => {
    if (!selectedReuniao) return false;
    const success = await updateTranscriptionCrua(selectedReuniao.id, newText);
    if (success) {
      setReunioes((prev) =>
        prev.map((r) => (r.id === selectedReuniao.id ? { ...r, transcricao_crua: newText } : r))
      );
      setSelectedReuniao((prev) => (prev ? { ...prev, transcricao_crua: newText } : null));
    }
    return success;
  };

  const handleSaveHotelNome = async (newName: string): Promise<boolean> => {
    if (!selectedReuniao) return false;
    const cleanName = newName.trim() === 'Visita Comercial Geral' ? '' : newName.trim();
    const success = await updateHotelNome(selectedReuniao.id, cleanName);
    if (success) {
      setReunioes((prev) =>
        prev.map((r) => (r.id === selectedReuniao.id ? { ...r, hotel_nome: cleanName } : r))
      );
      setSelectedReuniao((prev) => (prev ? { ...prev, hotel_nome: cleanName } : null));
    }
    return success;
  };

  const handleSaveResumoTopicos = async (newResumo: ResumoTopicos): Promise<boolean> => {
    if (!selectedReuniao) return false;
    const success = await updateResumoTopicos(selectedReuniao.id, newResumo);
    if (success) {
      setReunioes((prev) =>
        prev.map((r) => (r.id === selectedReuniao.id ? { ...r, resumo_topicos: newResumo } : r))
      );
      setSelectedReuniao((prev) => (prev ? { ...prev, resumo_topicos: newResumo } : null));
    }
    return success;
  };

  const handleDeleteReuniao = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmDelete = window.confirm('Deseja realmente apagar este relatório de visita comercial?');
    if (!confirmDelete) return;

    const success = await deleteReuniao(id);
    if (success) {
      const rest = reunioes.filter((r) => r.id !== id);
      setReunioes(rest);

      if (selectedReuniao?.id === id) {
        if (rest.length > 0) {
          setSelectedReuniao(rest[0]);
          setIsUploadingNew(false);
        } else {
          handleStartNew();
        }
      }
    }
  };

  const handleStartNew = () => {
    resetUpload();
    resetTranscription();
    setSelectedReuniao(null);
    setIsUploadingNew(true);
    setDrawerOpen(false);
  };

  const handleSelectHistory = (reuniao: Reuniao) => {
    setSelectedReuniao(reuniao);
    setIsUploadingNew(false);
    setDrawerOpen(false);
  };

  const historyList = (
    <ReunioesHistoryList
      reunioes={reunioes}
      selectedReuniao={selectedReuniao}
      isUploadingNew={isUploadingNew}
      onSelectReuniao={handleSelectHistory}
      onStartNew={handleStartNew}
      onDeleteReuniao={handleDeleteReuniao}
      disabled={uploading || processing}
    />
  );

  return (
    <Grid container spacing={3.5} sx={{ height: 'calc(100vh - 120px)', p: 1 }}>
      {/* Drawer móvel para Telas Pequenas */}
      {isMobile && (
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          className="no-print"
          slotProps={{
            root: {
              sx: { width: 290, border: 'none' },
            }
          }}
        >
          <Box sx={{ height: '100%' }}>{historyList}</Box>
        </Drawer>
      )}

      {/* Histórico fixo à esquerda para Desktops */}
      {!isMobile && (
        <Grid size={{ xs: 12, md: 3.5 }} className="no-print" sx={{ height: '100%' }}>
          {historyList}
        </Grid>
      )}

      {/* Coluna 2: Conteúdo Principal à Direita */}
      <Grid
        size={{ xs: 12, md: isMobile ? 12 : 8.5 }}
        sx={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        {/* Barra de Ferramentas responsiva para Mobile */}
        {isMobile && (
          <Box className="no-print" sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 0.5 }}>
            <IconButton
              onClick={() => setDrawerOpen(true)}
              color="primary"
              sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Typography>
              {isUploadingNew ? 'Nova Visita' : getHotelDisplayNome(selectedReuniao?.hotel_nome as string)}
            </Typography>
          </Box>
        )}

        {isUploadingNew ? (
          <Paper className="no-print" sx={{ p: 4, flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 700, color: 'text.primary' }}>
              Nova Automação de Relatório
            </Typography>
            <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
              Faça o upload do áudio gravado durante a visita comercial para transcrevê-lo automaticamente e obter o relatório direcionado de hotelaria gerado pela IA.
            </Typography>
            <AudioUploader
              uploading={uploading}
              processing={processing}
              error={uploadError || transcriptionError}
              audioUrl={audioUrl}
              onFileSelect={handleFileSelect}
              onReset={handleStartNew}
            />
          </Paper>
        ) : selectedReuniao ? (
          <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
            {/* Player de áudio da reunião selecionada */}
            <Paper className="no-print" sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <HeadsetIcon color="primary" />
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'text.primary' }}>
                    Áudio da Visita - {getHotelDisplayNome(selectedReuniao.hotel_nome)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Criado em: {new Date(selectedReuniao.data_criacao).toLocaleString('pt-BR')}
                  </Typography>
                </Box>
              </Box>
              <audio src={selectedReuniao.audio_url} controls style={{ height: 40, borderRadius: 20, backgroundColor: '#f1f3f4', maxWidth: '100%' }} />
            </Paper>

            {/* Editores e Relatórios */}
            <Box sx={{ flexGrow: 1, minHeight: 0, overflowY: isMobile ? 'auto' : 'hidden' }}>
              <Grid container spacing={2.5} sx={{ height: isMobile ? 'auto' : '100%' }}>
                <Grid
                  className="no-print"
                  size={{ xs: 12, md: 6 }}
                  sx={{
                    height: isMobile ? 'auto' : '100%',
                    minHeight: isMobile ? 380 : 'auto',
                    mb: isMobile ? 2.5 : 0,
                  }}
                >
                  <TranscriptionEditor
                    text={selectedReuniao.transcricao_crua}
                    saving={processing}
                    error={transcriptionError}
                    onSave={handleSaveTranscription}
                  />
                </Grid>
                <Grid
                  size={{ xs: 12, md: isMobile ? 12 : 6 }}
                  sx={{ height: isMobile ? 'auto' : '100%', minHeight: isMobile ? 480 : 'auto' }}
                >
                  <TopicSummary
                    summary={selectedReuniao.resumo_topicos}
                    hotelNome={selectedReuniao.hotel_nome}
                    onSaveHotelNome={handleSaveHotelNome}
                    onSaveResumoTopicos={handleSaveResumoTopicos}
                  />
                </Grid>
              </Grid>
            </Box>
          </Box>
        ) : (
          <Paper className="no-print" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', p: 3 }}>
            <Typography variant="body1" color="text.secondary">
              Selecione uma visita do histórico {isMobile ? 'no menu lateral' : 'à esquerda'} ou clique em "Novo Relatório".
            </Typography>
          </Paper>
        )}
      </Grid>
    </Grid>
  );
}
