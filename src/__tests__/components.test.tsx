import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TopicSummary } from '../features/transcricao/components/TopicSummary';
import { TranscriptionEditor } from '../features/transcricao/components/TranscriptionEditor';

describe('Componente TopicSummary', () => {
  const mockSummary = {
    participantes: ['Alice', 'Bob'],
    necessidades: ['Melhorar wifi', 'Ajustar check-in'],
    propostas: ['Proposta Premium'],
    proximos_passos: ['Reunião de alinhamento'],
    hotel_mencionado: 'Hotel Atlântico'
  };

  it('deve renderizar o banner de hotel com o nome correto', () => {
    render(<TopicSummary summary={mockSummary} hotelNome="Hotel Atlântico" onSaveHotelNome={async () => true} onSaveResumoTopicos={async () => true} />);
    expect(screen.getByText('Hotel Atlântico')).toBeInTheDocument();
    expect(screen.getByText('Título do Relatório / Hotel Destino')).toBeInTheDocument();
  });

  it('deve exibir mensagem de aviso quando nenhum hotel for especificado', () => {
    render(<TopicSummary summary={mockSummary} hotelNome={null} onSaveHotelNome={async () => true} onSaveResumoTopicos={async () => true} />);
    expect(screen.getByText('Visita Comercial Geral')).toBeInTheDocument();
  });

  it('deve listar os participantes envolvidos', () => {
    render(<TopicSummary summary={mockSummary} hotelNome="Hotel Atlântico" onSaveHotelNome={async () => true} onSaveResumoTopicos={async () => true} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('deve listar as dores e necessidades', () => {
    render(<TopicSummary summary={mockSummary} hotelNome="Hotel Atlântico" onSaveHotelNome={async () => true} onSaveResumoTopicos={async () => true} />);
    expect(screen.getByText('Melhorar wifi')).toBeInTheDocument();
    expect(screen.getByText('Ajustar check-in')).toBeInTheDocument();
  });

  it('deve listar as propostas e os próximos passos', () => {
    render(<TopicSummary summary={mockSummary} hotelNome="Hotel Atlântico" onSaveHotelNome={async () => true} onSaveResumoTopicos={async () => true} />);
    expect(screen.getByText('Proposta Premium')).toBeInTheDocument();
    expect(screen.getByText('Reunião de alinhamento')).toBeInTheDocument();
  });
});

describe('Componente TranscriptionEditor', () => {
  const defaultText = 'Esta é a transcrição de teste original.';

  it('deve renderizar o texto de transcrição fornecido', () => {
    render(
      <TranscriptionEditor
        text={defaultText}
        saving={false}
        error={null}
        onSave={async () => true}
      />
    );
    expect(screen.getByDisplayValue(defaultText)).toBeInTheDocument();
  });

  it('deve desabilitar o botão de salvar se não houver modificações', () => {
    render(
      <TranscriptionEditor
        text={defaultText}
        saving={false}
        error={null}
        onSave={async () => true}
      />
    );
    const saveButton = screen.getByRole('button', { name: /Salvar Alterações/i });
    expect(saveButton).toBeDisabled();
  });

  it('deve habilitar o botão de salvar e disparar onSave após edição', async () => {
    const mockOnSave = vi.fn().mockResolvedValue(true);
    render(
      <TranscriptionEditor
        text={defaultText}
        saving={false}
        error={null}
        onSave={mockOnSave}
      />
    );

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'Texto alterado.' } });

    const saveButton = screen.getByRole('button', { name: /Salvar Alterações/i });
    expect(saveButton).toBeEnabled();

    fireEvent.click(saveButton);
    expect(mockOnSave).toHaveBeenCalledWith('Texto alterado.');
  });
});
