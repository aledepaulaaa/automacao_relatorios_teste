'use client';

import React, { useContext } from 'react';
import { AppBar, Toolbar, Box, Typography, IconButton, Tooltip } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import { ThemeModeContext } from '../../../shared/ThemeRegistry';

export function Header() {
  const { toggleTheme, mode } = useContext(ThemeModeContext);

  return (
    <AppBar position="static" color="secondary" elevation={0} className="no-print" sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
      <Toolbar sx={{ px: 3, display: 'flex', justifyContent: 'space-between', minHeight: 70 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              backgroundColor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0px 2px 8px rgba(29, 44, 92, 0.3)',
            }}
          >
            <AutoAwesomeIcon sx={{ color: 'secondary.main', fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontFamily: 'var(--font-aleo)', letterSpacing: 0.5, fontWeight: 800 }}>
              HoGrow
            </Typography>
            <Typography variant="caption" sx={{ display: 'block', mt: -0.5, opacity: 0.8, fontWeight: 600, fontSize: '0.65rem' }}>
              REVENUE INTELLIGENCE
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary', display: { xs: 'none', sm: 'block' } }}>
            Automação de Relatórios Comerciais (IA)
          </Typography>
          
          {/* Botão de Alternância de Tema integrado */}
          <Tooltip title={mode === 'light' ? 'Ativar Modo Escuro' : 'Ativar Modo Claro'}>
            <IconButton
              onClick={toggleTheme}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '8px',
                p: 1,
                color: 'text.primary',
              }}
            >
              {mode === 'light' ? <DarkModeIcon sx={{ fontSize: 20 }} /> : <LightModeIcon sx={{ fontSize: 20 }} />}
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
