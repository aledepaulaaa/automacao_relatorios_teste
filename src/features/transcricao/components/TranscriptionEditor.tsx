'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, TextField, Button, Box, CircularProgress, Alert } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import EditNoteIcon from '@mui/icons-material/EditNote';

export interface TranscriptionEditorProps {
  text: string;
  saving: boolean;
  error: string | null;
  onSave: (newText: string) => Promise<boolean>;
}

export function TranscriptionEditor({
  text,
  saving,
  error,
  onSave,
}: TranscriptionEditorProps) {
  const [editedText, setEditedText] = useState(text);
  const [hasChanges, setHasChanges] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setEditedText(text);
    setHasChanges(false);
  }, [text]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEditedText(value);
    setHasChanges(value !== text);
  };

  const handleSave = async () => {
    setSuccessMessage(null);
    const success = await onSave(editedText);
    if (success) {
      setHasChanges(false);
      setSuccessMessage('Transcrição salva com sucesso no banco de dados!');
      setTimeout(() => setSuccessMessage(null), 4000);
    }
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <EditNoteIcon color="primary" sx={{ fontSize: 28 }} />
          <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 600 }}>
            Transcrição Crua
          </Typography>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Revise e edite a transcrição original gerada pela inteligência artificial antes de integrá-la ao CRM.
        </Typography>

        <TextField
          multiline
          rows={14}
          fullWidth
          value={editedText}
          onChange={handleChange}
          disabled={saving}
          placeholder="O texto transcrito da reunião aparecerá aqui para edição..."
          variant="outlined"
          sx={{
            flexGrow: 1,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'background.paper',
              '& fieldset': {
                borderColor: 'divider',
              },
            },
          }}
        />

        {error && (
          <Alert severity="error" sx={{ mt: 2, borderRadius: 3 }}>
            {error}
          </Alert>
        )}

        {successMessage && (
          <Alert severity="success" sx={{ mt: 2, borderRadius: 3 }}>
            {successMessage}
          </Alert>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
            disabled={!hasChanges || saving}
            onClick={handleSave}
          >
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
