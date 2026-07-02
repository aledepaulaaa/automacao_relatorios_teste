'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, TextField, IconButton, Button, Divider } from '@mui/material';
import HotelIcon from '@mui/icons-material/Hotel';
import PeopleIcon from '@mui/icons-material/People';
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { ResumoTopicos } from '../../../shared/types';
import { EditableListSection } from './EditableListSection';
import { getHotelDisplayNome } from './ReunioesHistoryList';

export interface TopicSummaryProps {
  summary: ResumoTopicos;
  hotelNome: string | null;
  onSaveHotelNome: (newName: string) => Promise<boolean>;
  onSaveResumoTopicos: (newResumo: ResumoTopicos) => Promise<boolean>;
}

export function TopicSummary({
  summary,
  hotelNome,
  onSaveHotelNome,
  onSaveResumoTopicos,
}: TopicSummaryProps) {
  const { participantes = [], necessidades = [], propostas = [], proximos_passos = [] } = summary;

  const [isEditing, setIsEditing] = useState(false);
  const [tempHotelNome, setTempHotelNome] = useState(getHotelDisplayNome(hotelNome));

  useEffect(() => {
    setTempHotelNome(getHotelDisplayNome(hotelNome));
  }, [hotelNome]);

  const handleSaveHotel = async () => {
    const success = await onSaveHotelNome(tempHotelNome);
    if (success) {
      setIsEditing(false);
    }
  };

  const isHotelValido = hotelNome && hotelNome !== 'null' && hotelNome !== 'undefined' && hotelNome.trim() !== '';

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <Card className="print-card" sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Banner de Direcionamento do Hotel / Título */}
      <Box
        sx={{
          py: 2.5,
          px: 3,
          background: isHotelValido
            ? 'linear-gradient(135deg, #1D2C5C 0%, #2A3F7A 100%)'
            : 'linear-gradient(135deg, #718096 0%, #4A5568 100%)',
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <HotelIcon sx={{ fontSize: 32, color: isHotelValido ? '#FFAA01' : '#EFEFEF' }} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1.2, opacity: 0.85, fontWeight: 600 }}>
              Título do Relatório / Hotel Destino
            </Typography>
            {isEditing ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <TextField
                  size="small"
                  value={tempHotelNome}
                  onChange={(e) => setTempHotelNome(e.target.value)}
                  variant="standard"
                  autoFocus
                  slotProps={{
                    input: {
                      style: { color: '#FFFFFF', fontWeight: 700, fontSize: '1.25rem' }
                    }
                  }}
                  sx={{
                    '& .MuiInput-underline:before': { borderBottomColor: 'rgba(255,255,255,0.4)' },
                    '& .MuiInput-underline:hover:before': { borderBottomColor: '#FFFFFF' },
                    '& .MuiInput-underline:after': { borderBottomColor: '#FFAA01' },
                    flexGrow: 1,
                  }}
                />
                <IconButton size="small" onClick={handleSaveHotel} sx={{ color: '#FFAA01' }}>
                  <CheckIcon />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => {
                    setIsEditing(false);
                    setTempHotelNome(getHotelDisplayNome(hotelNome));
                  }}
                  sx={{ color: '#EFEFEF' }}
                >
                  <CloseIcon />
                </IconButton>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.2 }}>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {getHotelDisplayNome(hotelNome)}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => setIsEditing(true)}
                  className="no-print"
                  sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#FFFFFF' } }}
                >
                  <EditIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            )}
          </Box>
        </Box>

        {/* Botão de Exportar PDF */}
        <Button
          variant="contained"
          size="medium"
          startIcon={<PictureAsPdfIcon />}
          onClick={handleExportPDF}
          className="no-print"
          sx={{
            backgroundColor: '#FFAA01',
            color: '#1D2C5C',
            fontWeight: 800,
            borderRadius: '8px',
            textTransform: 'none',
            py: 1,
            alignSelf: 'flex-start',
            boxShadow: '0 4px 12px rgba(255, 170, 1, 0.3)',
            '&:hover': {
              backgroundColor: '#E69500',
            },
          }}
        >
          Exportar Relatório PDF
        </Button>
      </Box>

      {/* Conteúdo das Seções com Edição Individual */}
      <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3.5, flexGrow: 1, overflowY: 'auto' }}>
        <EditableListSection
          title="Participantes Envolvidos"
          items={participantes}
          icon={<PeopleIcon color="primary" fontSize="small" />}
          emptyPlaceholder="Nenhum participante identificado no relatório."
          addButtonText="Adicionar Participante"
          isChipLayout
          onSave={async (newItems) => onSaveResumoTopicos({ ...summary, participantes: newItems })}
        />

        <Divider />

        <EditableListSection
          title="Dores e Necessidades do Hotel"
          items={necessidades}
          icon={<ErrorOutlinedIcon sx={{ color: '#D32F2F' }} fontSize="small" />}
          emptyPlaceholder="Nenhuma necessidade identificada no relatório."
          addButtonText="Adicionar Necessidade"
          onSave={async (newItems) => onSaveResumoTopicos({ ...summary, necessidades: newItems })}
        />

        <Divider />

        <EditableListSection
          title="Propostas Comerciais / Soluções"
          items={propostas}
          icon={<AssignmentIcon color="primary" fontSize="small" />}
          emptyPlaceholder="Nenhuma proposta comercial identificada no relatório."
          addButtonText="Adicionar Proposta"
          onSave={async (newItems) => onSaveResumoTopicos({ ...summary, propostas: newItems })}
        />

        <Divider />

        <EditableListSection
          title="Próximos Passos / To-Do"
          items={proximos_passos}
          icon={<CheckCircleOutlinedIcon sx={{ color: '#2E7D32' }} fontSize="small" />}
          emptyPlaceholder="Nenhum próximo passo identificado no relatório."
          addButtonText="Adicionar Próximo Passo"
          onSave={async (newItems) => onSaveResumoTopicos({ ...summary, proximos_passos: newItems })}
        />
      </CardContent>
    </Card>
  );
}
