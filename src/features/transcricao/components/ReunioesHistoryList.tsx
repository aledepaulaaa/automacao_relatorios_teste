'use client';

import React from 'react';
import { Box, Typography, Button, Paper, List, ListItemButton, Divider, Chip, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { Reuniao } from '../../../shared/types';

export interface ReunioesHistoryListProps {
  reunioes: Reuniao[];
  selectedReuniao: Reuniao | null;
  isUploadingNew: boolean;
  onSelectReuniao: (reuniao: Reuniao) => void;
  onStartNew: () => void;
  onDeleteReuniao: (id: string, e: React.MouseEvent) => void;
  disabled: boolean;
}

export function getHotelDisplayNome(nome: string | null): string {
  if (!nome || nome === 'null' || nome === 'undefined' || nome.trim() === '') {
    return 'Visita Comercial Geral';
  }
  return nome;
}

export function ReunioesHistoryList({
  reunioes,
  selectedReuniao,
  isUploadingNew,
  onSelectReuniao,
  onStartNew,
  onDeleteReuniao,
  disabled,
}: ReunioesHistoryListProps) {
  return (
    <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
          Visitas & Reuniões
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<AddIcon />}
          onClick={onStartNew}
          disabled={disabled}
          sx={{ borderRadius: 3 }}
        >
          Novo Relatório
        </Button>
      </Box>
      <Divider sx={{ mb: 1.5 }} />

      <Box sx={{ flexGrow: 1, overflowY: 'auto', pr: 1 }}>
        {reunioes.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '70%' }}>
            <Typography variant="body2" color="text.secondary" align="center">
              Nenhum relatório comercial gerado ainda.
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {reunioes.map((item) => {
              const isSelected = selectedReuniao?.id === item.id && !isUploadingNew;
              return (
                <ListItemButton
                  key={item.id}
                  selected={isSelected}
                  onClick={() => onSelectReuniao(item)}
                  sx={{
                    borderRadius: '12px', // Reduzido o borderRadius exagerado do estilo pílula anterior
                    mb: 1.5,
                    border: '1px solid',
                    borderColor: isSelected ? 'primary.main' : 'divider',
                    backgroundColor: isSelected ? 'action.selected' : 'background.paper',
                    p: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    textAlign: 'left',
                    position: 'relative',
                  }}
                >
                  {/* Botão de Excluir no canto superior direito do card */}
                  <IconButton
                    size="small"
                    onClick={(e) => onDeleteReuniao(item.id, e)}
                    className="no-print"
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      color: 'text.secondary',
                      '&:hover': {
                        color: 'error.main',
                        backgroundColor: 'error.lighter',
                      },
                    }}
                  >
                    <DeleteOutlineOutlinedIcon sx={{ fontSize: 18 }} />
                  </IconButton>

                  <Typography
                    variant="body1"
                    noWrap
                    sx={{
                      fontWeight: 700,
                      color: 'text.primary',
                      width: 'calc(100% - 24px)', // Garante espaço para o ícone de lixeira
                      mb: 0.5,
                    }}
                  >
                    {getHotelDisplayNome(item.hotel_nome)}
                  </Typography>

                  <Box sx={{ mt: 0.5, width: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                      <CalendarMonthIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(item.data_criacao).toLocaleDateString('pt-BR')}
                      </Typography>
                    </Box>
                    <Chip
                      label={item.hotel_nome && item.hotel_nome !== 'null' ? 'Relatório Direcionado' : 'Reunião Geral'}
                      size="small"
                      color={item.hotel_nome && item.hotel_nome !== 'null' ? 'primary' : 'default'}
                      variant="outlined"
                      sx={{ height: 18, fontSize: '0.65rem' }}
                    />
                  </Box>
                </ListItemButton>
              );
            })}
          </List>
        )}
      </Box>
    </Paper>
  );
}
