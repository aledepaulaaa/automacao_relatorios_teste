import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAudioUpload } from '../features/transcricao/hooks/useAudioUpload';
import { useTranscription } from '../features/transcricao/hooks/useTranscription';
import { supabase } from '../features/transcricao/services/supabaseClient';

// Mock do supabaseClient
vi.mock('../features/transcricao/services/supabaseClient', () => {
  const mockStorageFrom = {
    upload: vi.fn(),
    getPublicUrl: vi.fn(),
  };

  const mockFrom = {
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    eq: vi.fn(),
    select: vi.fn(),
    single: vi.fn(),
  };

  // Encadeamento de métodos para mocks do supabase
  mockFrom.insert.mockReturnValue(mockFrom);
  mockFrom.update.mockReturnValue(mockFrom);
  mockFrom.delete.mockReturnValue(mockFrom);
  mockFrom.eq.mockReturnValue(mockFrom);
  mockFrom.select.mockReturnValue(mockFrom);
  mockFrom.single.mockReturnValue({ data: null, error: null });

  return {
    supabase: {
      storage: {
        from: vi.fn().mockReturnValue(mockStorageFrom),
      },
      from: vi.fn().mockReturnValue(mockFrom),
    },
  };
});

describe('Hook useAudioUpload', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve inicializar com o estado correto', () => {
    const { result } = renderHook(() => useAudioUpload());
    expect(result.current.uploading).toBe(false);
    expect(result.current.error).toBe(null);
    expect(result.current.audioUrl).toBe(null);
  });

  it('deve retornar erro para formato de arquivo inválido', async () => {
    const { result } = renderHook(() => useAudioUpload());
    const file = new File(['audio content'], 'test.txt', { type: 'text/plain' });

    let url: string | null = null;
    await act(async () => {
      url = await result.current.uploadAudio(file);
    });

    expect(url).toBe(null);
    expect(result.current.error).toContain('Formato de arquivo inválido');
    expect(result.current.uploading).toBe(false);
  });
});

describe('Hook useTranscription', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  it('deve inicializar com o estado correto', () => {
    const { result } = renderHook(() => useTranscription());
    expect(result.current.processing).toBe(false);
    expect(result.current.error).toBe(null);
    expect(result.current.reuniao).toBe(null);
  });

  it('deve tratar falhas de API na chamada de processamento', async () => {
    // Mock do fetch global para falhar
    (global.fetch as any).mockResolvedValueOnce({
      ok: false,
      statusText: 'Internal Server Error',
      json: async () => ({ error: 'Falha na IA' }),
    });

    const { result } = renderHook(() => useTranscription());

    let reuniaoResult = null;
    await act(async () => {
      reuniaoResult = await result.current.processAudio('https://example.com/audio.mp3');
    });

    expect(reuniaoResult).toBe(null);
    expect(result.current.error).toBe('Falha na IA');
    expect(result.current.processing).toBe(false);
  });

  it('deve chamar updateHotelNome e atualizar o estado da reuniao', async () => {
    const { result } = renderHook(() => useTranscription());

    let success = false;
    await act(async () => {
      success = await result.current.updateHotelNome('123', 'Novo Hotel');
    });

    expect(success).toBe(true);
    expect(result.current.error).toBe(null);
  });

  it('deve chamar updateResumoTopicos e retornar sucesso', async () => {
    const { result } = renderHook(() => useTranscription());
    const mockResumo: any = {
      participantes: ['Carlos'],
      necessidades: ['Wifi instável'],
      propostas: [],
      proximos_passos: []
    };

    let success = false;
    await act(async () => {
      success = await result.current.updateResumoTopicos('123', mockResumo);
    });

    expect(success).toBe(true);
    expect(result.current.error).toBe(null);
  });

  it('deve chamar deleteReuniao e retornar sucesso', async () => {
    const { result } = renderHook(() => useTranscription());

    let success = false;
    await act(async () => {
      success = await result.current.deleteReuniao('123');
    });

    expect(success).toBe(true);
    expect(result.current.error).toBe(null);
  });
});
