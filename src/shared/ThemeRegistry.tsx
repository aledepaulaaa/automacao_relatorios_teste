'use client';

import React, { useState, useEffect } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { lightTheme, darkTheme } from './theme';

// Contexto para permitir alternância de temas em qualquer componente filho (ex: AppBar)
export const ThemeModeContext = React.createContext({
  toggleTheme: () => {},
  mode: 'dark' as 'light' | 'dark',
});

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<'light' | 'dark'>('dark'); // Padrão Dark Mode elegante
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const theme = mode === 'light' ? lightTheme : darkTheme;

  const toggleMode = () => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  if (!mounted) {
    // Evita o hydration mismatch renderizando apenas a árvore nativa sem o contexto de tema dinâmico até montar no cliente
    return <div style={{ visibility: 'hidden' }}>{children}</div>;
  }

  return (
    <ThemeModeContext.Provider value={{ toggleTheme: toggleMode, mode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
