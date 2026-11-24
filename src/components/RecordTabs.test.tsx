import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RecordTabs from './RecordTabs';
import type { RecordField } from './RecordTabs';

interface Note {
  id: number;
  reason: string;
  diagnosis: string | null;
}

const fields: RecordField<Note>[] = [
  { name: 'reason', label: 'Motivo', required: true },
  { name: 'diagnosis', label: 'Diagnóstico' },
];

const records: Note[] = [{ id: 1, reason: 'Vacina anual', diagnosis: 'Saudável' }];

const renderTab = (overrides: Partial<React.ComponentProps<typeof RecordTabs<Note>>> = {}) => {
  const onSave = vi.fn().mockResolvedValue(undefined);
  render(
    <RecordTabs<Note>
      title="Consultas"
      description="Descrição"
      records={records}
      isLoading={false}
      fields={fields}
      getTitle={(record) => record.reason}
      onSave={onSave}
      {...overrides}
    />,
  );
  return { onSave };
};

describe('RecordTabs', () => {
  it('lista os registros e abre o modal de edição preenchido', async () => {
    const user = userEvent.setup();
    renderTab();

    expect(screen.getByText('Vacina anual')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ver/Editar' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(/Motivo/)).toHaveValue('Vacina anual');
    expect(screen.getByLabelText(/Diagnóstico/)).toHaveValue('Saudável');
  });

  it('salva um novo registro com os valores do formulário', async () => {
    const user = userEvent.setup();
    const { onSave } = renderTab();

    await user.click(screen.getByRole('button', { name: 'Novo registro' }));
    await user.type(screen.getByLabelText(/Motivo/), 'Check-up');
    await user.click(screen.getByRole('button', { name: 'Salvar registro' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith({ reason: 'Check-up', diagnosis: '' }, null);
    expect(await screen.findByText('Registro salvo com sucesso.')).toBeInTheDocument();
  });

  it('mostra erro e mantém o modal aberto quando o salvamento falha', async () => {
    const user = userEvent.setup();
    renderTab({ onSave: vi.fn().mockRejectedValue(new Error('offline')) });

    await user.click(screen.getByRole('button', { name: 'Novo registro' }));
    await user.type(screen.getByLabelText(/Motivo/), 'Check-up');
    await user.click(screen.getByRole('button', { name: 'Salvar registro' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
