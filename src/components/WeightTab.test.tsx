import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { saveRecord } from '../api/petRecords';
import { toIsoDate } from '../lib/dates';
import type { WeightEntry } from '../types';
import WeightTab from './WeightTab';

vi.mock('../api/petRecords', () => ({
  saveRecord: vi.fn().mockResolvedValue(undefined),
  deleteRecord: vi.fn().mockResolvedValue(undefined),
}));

const records: WeightEntry[] = [
  { id: 1, pet_id: 7, weight_kg: '10.00', measurement_date: '2026-09-01' },
  { id: 2, pet_id: 7, weight_kg: '12.50', measurement_date: '2026-11-01' },
];

const renderTab = (list: WeightEntry[] = records) => {
  const onChanged = vi.fn();
  render(<WeightTab petId={7} records={list} isLoading={false} onChanged={onChanged} />);
  return { onChanged };
};

describe('WeightTab', () => {
  beforeEach(() => {
    vi.mocked(saveRecord).mockClear();
  });

  it('mostra o peso atual (a medição mais recente) e lista da mais nova para a mais antiga', () => {
    renderTab();

    expect(screen.getByText('Peso atual').parentElement).toHaveTextContent('12,50 kg');
    expect(screen.getByText('Peso atual').parentElement).toHaveTextContent('Medido em 01/11/2026');
    const titles = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    expect(titles).toEqual(['12,50 kg', '10,00 kg']);
  });

  it('registra o peso atual com a data de hoje já preenchida', async () => {
    const user = userEvent.setup();
    const { onChanged } = renderTab([]);

    await user.click(screen.getByRole('button', { name: 'Registrar peso atual' }));
    expect(screen.getByLabelText(/Data da medição/)).toHaveValue(toIsoDate());
    expect(screen.getByLabelText(/Data da medição/)).toHaveAttribute('max', toIsoDate());

    await user.type(screen.getByLabelText(/Peso \(kg\)/), '13.4');
    await user.click(screen.getByRole('button', { name: 'Salvar registro' }));

    await waitFor(() => expect(saveRecord).toHaveBeenCalledTimes(1));
    expect(vi.mocked(saveRecord).mock.calls[0]).toEqual([
      '/pets/7/weights',
      null,
      { weight_kg: '13.4', measurement_date: toIsoDate() },
    ]);
    expect(onChanged).toHaveBeenCalledTimes(1);
  });

  it('altera uma medição existente', async () => {
    const user = userEvent.setup();
    renderTab();

    await user.click(screen.getAllByRole('button', { name: 'Ver/Editar' })[0]);
    const weight = screen.getByLabelText(/Peso \(kg\)/);
    expect(weight).toHaveValue(12.5);
    await user.clear(weight);
    await user.type(weight, '12.8');
    await user.click(screen.getByRole('button', { name: 'Salvar registro' }));

    await waitFor(() => expect(saveRecord).toHaveBeenCalledTimes(1));
    expect(vi.mocked(saveRecord).mock.calls[0]).toEqual([
      '/pets/7/weights',
      2,
      { weight_kg: '12.8', measurement_date: '2026-11-01' },
    ]);
  });
});
