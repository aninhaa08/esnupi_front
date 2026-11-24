import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import WeightChart from './WeightChart';

describe('WeightChart', () => {
  it('mostra o estado vazio quando não há medições', () => {
    render(<WeightChart data={[]} />);
    expect(screen.getByText('Nenhuma medição de peso')).toBeInTheDocument();
  });

  it('renderiza o gráfico quando há medições', () => {
    const { container } = render(
      <WeightChart
        data={[
          { id: 1, pet_id: 1, weight_kg: '12.50', measurement_date: '2026-01-10T12:00:00Z' },
          { id: 2, pet_id: 1, weight_kg: '13.00', measurement_date: '2026-02-10T12:00:00Z' },
        ]}
      />,
    );
    expect(screen.queryByText('Nenhuma medição de peso')).not.toBeInTheDocument();
    expect(container.querySelector('.recharts-responsive-container')).not.toBeNull();
  });
});
