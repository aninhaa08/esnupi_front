import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import VetVisitsTab from './VetVisitsTab';
import { saveRecord } from '../api/petRecords';

vi.mock('../api/petRecords', () => ({
  saveRecord: vi.fn().mockResolvedValue(undefined),
  deleteRecord: vi.fn().mockResolvedValue(undefined),
}));

const providers = [{ value: 1, label: 'Clínica Petlove' }];

describe('VetVisitsTab', () => {
  beforeEach(() => {
    vi.mocked(saveRecord).mockClear();
  });

  it('oferece o select de prestador e envia o payload com ids numéricos', async () => {
    const user = userEvent.setup();
    const onChanged = vi.fn();
    render(
      <VetVisitsTab
        petId={7}
        records={[]}
        isLoading={false}
        providers={providers}
        onChanged={onChanged}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Novo registro' }));
    fireEvent.change(screen.getByLabelText(/Data e hora da consulta/), { target: { value: '2026-03-10T14:00' } });
    await user.selectOptions(screen.getByLabelText(/Veterinário ou clínica/), '1');
    await user.type(screen.getByLabelText(/Motivo/), 'Check-up anual');
    await user.click(screen.getByRole('button', { name: 'Salvar registro' }));

    await waitFor(() => expect(saveRecord).toHaveBeenCalledTimes(1));
    const [path, id, body] = vi.mocked(saveRecord).mock.calls[0];
    expect(path).toBe('/pets/7/vet-visits');
    expect(id).toBeNull();
    expect(body).toMatchObject({ provider_id: 1, reason: 'Check-up anual', diagnosis: null });
    expect(onChanged).toHaveBeenCalledTimes(1);
  });
});
