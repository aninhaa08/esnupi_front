import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { WeightEntry } from '../types';
import { formatWeightKg, parseWeightKg } from '../lib/utils';
import { formatDate, parseIsoDate } from '../lib/dates';
import { palette } from '../lib/colors';
import EmptyState from './EmptyState';

interface WeightChartProps {
  data: WeightEntry[];
}

const WeightChart = ({ data }: WeightChartProps) => {
  const chartData = data
    .map((entry) => ({
      // measurement_date é só data ("2026-11-01"): lê como data local, sem cair no dia anterior.
      time: parseIsoDate(entry.measurement_date).getTime(),
      label: formatDate(entry.measurement_date),
      weight: parseWeightKg(entry.weight_kg),
    }))
    .sort((a, b) => a.time - b.time);

  if (chartData.length === 0) {
    return <EmptyState title="Nenhuma medição de peso" description="Registre o peso para acompanhar a evolução." />;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={palette.lightPurple} />
          <XAxis dataKey="label" stroke={palette.black} />
          <YAxis
            stroke={palette.black}
            domain={['auto', 'auto']}
            tickFormatter={(value: number) => `${value.toFixed(1).replace('.', ',')} kg`}
            width={72}
          />
          <Tooltip formatter={(value) => `${formatWeightKg(Number(value))} kg`} />
          <Line type="linear" dataKey="weight" stroke={palette.darkPurple} strokeWidth={2} dot={{ r: 4, fill: palette.darkGreen }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default WeightChart;
