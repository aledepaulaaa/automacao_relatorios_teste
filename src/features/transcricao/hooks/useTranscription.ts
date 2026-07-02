'use client';

import { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { Reuniao, ResumoTopicos } from '../../../shared/types';

export interface UseTranscriptionReturn {
  processing: boolean;
  error: string | null;
  reuniao: Reuniao | null;
  processAudio: (audioUrl: string) => Promise<Reuniao | null>;
  updateTranscriptionCrua: (id: string, newText: string) => Promise<boolean>;
  updateHotelNome: (id: string, newHotelNome: string) => Promise<boolean>;
  updateResumoTopicos: (id: string, newResumo: ResumoTopicos) => Promise<boolean>;
  deleteReuniao: (id: string) => Promise<boolean>;
  resetTranscription: () => void;
}

export function useTranscription(): UseTranscriptionReturn {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reuniao, setReuniao] = useState<Reuniao | null>(null);

  const resetTranscription = () => {
    setProcessing(false);
    setError(null);
    setReuniao(null);
  };

  const processAudio = async (audioUrl: string): Promise<Reuniao | null> => {
    setProcessing(true);
    setError(null);
    setReuniao(null);

    try {
      // 1. Chamar a rota de API local
      const apiResponse = await fetch('/api/transcrever', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ audioUrl }),
      });

      if (!apiResponse.ok) {
        const errorData = await apiResponse.json().catch(() => ({}));
        throw new Error(errorData.error || `Erro na API: ${apiResponse.statusText}`);
      }

      const iaResult = await apiResponse.json();

      // 2. Persistir no Supabase
      const { data, error: insertError } = await supabase
        .from('reunioes')
        .insert({
          audio_url: audioUrl,
          transcricao_crua: iaResult.transcricao_crua,
          resumo_topicos: iaResult.resumo_topicos,
          hotel_nome: iaResult.hotel_mencionado,
        })
        .select()
        .single();

      if (insertError) {
        throw new Error(`Erro ao salvar no banco de dados: ${insertError.message}`);
      }

      const novaReuniao: Reuniao = {
        id: data.id,
        audio_url: data.audio_url,
        transcricao_crua: data.transcricao_crua,
        resumo_topicos: data.resumo_topicos as ResumoTopicos,
        hotel_nome: data.hotel_nome,
        data_criacao: data.data_criacao,
      };

      setReuniao(novaReuniao);
      return novaReuniao;
    } catch (err: any) {
      console.error('Erro no processamento da transcrição:', err);
      const errMsg = err?.message || 'Falha ao processar o áudio com a Inteligência Artificial.';
      setError(errMsg);
      return null;
    } finally {
      setProcessing(false);
    }
  };

  const updateTranscriptionCrua = async (id: string, newText: string): Promise<boolean> => {
    setError(null);
    try {
      const { error: updateError } = await supabase
        .from('reunioes')
        .update({ transcricao_crua: newText })
        .eq('id', id);

      if (updateError) {
        throw new Error(updateError.message);
      }

      setReuniao((prev) => (prev && prev.id === id ? { ...prev, transcricao_crua: newText } : prev));
      return true;
    } catch (err: any) {
      console.error('Erro ao atualizar a transcrição:', err);
      setError(err?.message || 'Falha ao atualizar o texto da transcrição.');
      return false;
    }
  };

  const updateHotelNome = async (id: string, newHotelNome: string): Promise<boolean> => {
    setError(null);
    try {
      const { error: updateError } = await supabase
        .from('reunioes')
        .update({ hotel_nome: newHotelNome })
        .eq('id', id);

      if (updateError) {
        throw new Error(updateError.message);
      }

      setReuniao((prev) => (prev && prev.id === id ? { ...prev, hotel_nome: newHotelNome } : prev));
      return true;
    } catch (err: any) {
      console.error('Erro ao atualizar o hotel:', err);
      setError(err?.message || 'Falha ao atualizar o nome do hotel.');
      return false;
    }
  };

  const updateResumoTopicos = async (id: string, newResumo: ResumoTopicos): Promise<boolean> => {
    setError(null);
    try {
      const { error: updateError } = await supabase
        .from('reunioes')
        .update({ resumo_topicos: newResumo })
        .eq('id', id);

      if (updateError) {
        throw new Error(updateError.message);
      }

      setReuniao((prev) => (prev && prev.id === id ? { ...prev, resumo_topicos: newResumo } : prev));
      return true;
    } catch (err: any) {
      console.error('Erro ao atualizar o resumo:', err);
      setError(err?.message || 'Falha ao atualizar o resumo estruturado.');
      return false;
    }
  };

  const deleteReuniao = async (id: string): Promise<boolean> => {
    setError(null);
    try {
      const { error: deleteError } = await supabase
        .from('reunioes')
        .delete()
        .eq('id', id);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      if (reuniao?.id === id) {
        setReuniao(null);
      }
      return true;
    } catch (err: any) {
      console.error('Erro ao excluir reunião:', err);
      setError(err?.message || 'Falha ao excluir a reunião.');
      return false;
    }
  };

  return {
    processing,
    error,
    reuniao,
    processAudio,
    updateTranscriptionCrua,
    updateHotelNome,
    updateResumoTopicos,
    deleteReuniao,
    resetTranscription,
  };
}
