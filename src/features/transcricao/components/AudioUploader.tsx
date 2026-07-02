'use client';

import React, { useRef, useState } from 'react';
import { Box, Typography, Button, CircularProgress, Alert } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AudioFileIcon from '@mui/icons-material/AudioFile';

export interface AudioUploaderProps {
  uploading: boolean;
  processing: boolean;
  error: string | null;
  audioUrl: string | null;
  onFileSelect: (file: File) => void;
  onReset?: () => void;
}

export function AudioUploader({
  uploading,
  processing,
  error,
  audioUrl,
  onFileSelect,
  onReset,
}: AudioUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const isLoading = uploading || processing;

  return (
    <Box sx={{ width: '100%', mb: 4 }}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
        style={{ display: 'none' }}
        onChange={handleChange}
        disabled={isLoading}
      />

      <Box
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        sx={{
          border: '2px dashed',
          borderColor: dragActive ? 'primary.main' : 'secondary.main',
          borderRadius: 4,
          p: 5,
          textAlign: 'center',
          backgroundColor: dragActive ? 'action.hover' : 'background.paper',
          cursor: isLoading ? 'not-allowed' : 'pointer',
          transition: 'all 0.3s ease',
          opacity: isLoading ? 0.7 : 1,
          '&:hover': {
            borderColor: 'primary.main',
            transform: isLoading ? 'none' : 'translateY(-2px)',
            boxShadow: isLoading ? 'none' : '0px 10px 30px rgba(0, 0, 0, 0.08)',
          },
        }}
        onClick={isLoading ? undefined : onButtonClick}
      >
        {isLoading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 2 }}>
            <CircularProgress color="primary" size={50} sx={{ mb: 2 }} />
            <Typography variant="h6" color="text.primary" gutterBottom>
              {uploading ? 'Enviando áudio para o Storage...' : 'Processando IA (Transcrevendo e Analisando)...'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Por favor, aguarde alguns instantes. Isso pode levar de 15 a 30 segundos.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {audioUrl ? (
              <AudioFileIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
            ) : (
              <CloudUploadIcon sx={{ fontSize: 60, color: 'secondary.main', mb: 2 }} />
            )}
            <Typography variant="h6" color="text.primary" gutterBottom>
              Arrastar e soltar arquivo de áudio aqui
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Suporta formatos .mp3, .wav e .ogg (gravações de reuniões)
            </Typography>
            <Button
              variant="contained"
              color="primary"
              disabled={isLoading}
              onClick={(e) => {
                e.stopPropagation();
                onButtonClick();
              }}
            >
              Selecionar Arquivo
            </Button>
          </Box>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mt: 2, borderRadius: 3 }}>
          {error}
        </Alert>
      )}

      {audioUrl && !isLoading && onReset && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button variant="text" color="error" onClick={onReset}>
            Limpar e Novo Upload
          </Button>
        </Box>
      )}
    </Box>
  );
}
