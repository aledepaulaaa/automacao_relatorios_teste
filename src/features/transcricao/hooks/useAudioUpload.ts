'use client';

import { useState } from 'react';
import { supabase } from '../services/supabaseClient';

export interface UseAudioUploadReturn {
  uploading: boolean;
  error: string | null;
  audioUrl: string | null;
  uploadAudio: (file: File) => Promise<string | null>;
  resetUpload: () => void;
}

export function useAudioUpload(): UseAudioUploadReturn {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const resetUpload = () => {
    setUploading(false);
    setError(null);
    setAudioUrl(null);
  };

  const uploadAudio = async (file: File): Promise<string | null> => {
    setUploading(true);
    setError(null);
    setAudioUrl(null);

    // Validações do formato de áudio conforme regras
    const validExtensions = ['mp3', 'wav', 'ogg', 'mpeg'];
    const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';

    if (!validExtensions.includes(fileExtension)) {
      const errMessage = 'Formato de arquivo inválido. Apenas .mp3, .wav e .ogg são suportados.';
      setError(errMessage);
      setUploading(false);
      return null;
    }

    try {
      // Gerar um nome único para o arquivo para evitar colisões
      const fileId = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const fileName = `${fileId}.${fileExtension}`;

      // Upload do arquivo para o bucket
      const { data, error: uploadError } = await supabase.storage
        .from('audios-reunioes')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      if (!data) {
        throw new Error('Nenhum dado retornado após o upload do arquivo.');
      }

      // Obtenção da URL pública
      const { data: publicUrlData } = supabase.storage
        .from('audios-reunioes')
        .getPublicUrl(data.path);

      const publicUrl = publicUrlData.publicUrl;
      setAudioUrl(publicUrl);
      return publicUrl;
    } catch (err: any) {
      console.error('Erro no upload de áudio:', err);
      const errMsg = err?.message || 'Falha ao realizar o upload do arquivo de áudio.';
      setError(errMsg);
      return null;
    } finally {
      setUploading(false);
    }
  };

  return {
    uploading,
    error,
    audioUrl,
    uploadAudio,
    resetUpload,
  };
}
