import type { WeightEntry } from '../types';
import { deleteRecord, saveRecord } from '../api/petRecords';
import { formatDate, toIsoDate } from '../lib/dates';
import { formatWeightKg, parseWeightKg } from '../lib/utils';
import RecordTabs from './RecordTabs';
import type { FormValues, RecordField } from './RecordTabs';
import WeightChart from './WeightChart';

interface WeightTabProps {
  petId: number;
  records: WeightEntry[];
  isLoading: boolean;
  loadError?: string | null;
  onChanged: () => void;
}

/** Mais recente primeiro; no mesmo dia, a última registrada. */
const newestFirst = (a: WeightEntry, b: WeightEntry) =>
  b.measurement_date.localeCompare(a.measurement_date) || b.id - a.id;

const WeightTab = ({ petId, records, isLoading, loadError, onChanged }: WeightTabProps) => {
  const path = `/pets/${petId}/weights`;
  const sorted = [...records].sort(newestFirst);
  const current = sorted[0];

  // A data não pode ser no futuro (o back recusa); o limite é calculado ao abrir o formulário.
  const fields: RecordField<WeightEntry>[] = [
    { name: 'weight_kg', label: 'Peso (kg)', type: 'number', required: true, step: '0.01', min: '0.01' },
    { name: 'measurement_date', label: 'Data da medição', type: 'date', required: true, max: toIsoDate() },
  ];

  const handleSave = async (values: FormValues, record: WeightEntry | null) => {
    await saveRecord(path, record?.id ?? null, {
      weight_kg: values.weight_kg.trim(),
      measurement_date: values.measurement_date,
    });
    onChanged();
  };

  const handleDelete = async (record: WeightEntry) => {
    await deleteRecord(path, record.id);
    onChanged();
  };

  return (
    <RecordTabs<WeightEntry>
      title="Peso"
      description="Registre o peso atual e acompanhe a evolução ao longo do tempo."
      records={sorted}
      isLoading={isLoading}
      loadError={loadError}
      fields={fields}
      newLabel="Registrar peso atual"
      getNewValues={() => ({ measurement_date: toIsoDate() })}
      getTitle={(record) => `${formatWeightKg(parseWeightKg(record.weight_kg))} kg`}
      getSubtitle={(record) => `Medido em ${formatDate(record.measurement_date)}`}
      onSave={handleSave}
      onDelete={handleDelete}
    >
      {current && !isLoading && !loadError && (
        <div className="space-y-4">
          <div className="rounded-lg border border-light-purple/60 bg-light-purple/20 p-4">
            <p className="text-sm text-black/60">Peso atual</p>
            <p className="text-2xl font-bold text-dark-purple">
              {formatWeightKg(parseWeightKg(current.weight_kg))} kg
            </p>
            <p className="text-sm text-black/60">Medido em {formatDate(current.measurement_date)}</p>
          </div>
          <WeightChart data={records} />
        </div>
      )}
    </RecordTabs>
  );
};

export default WeightTab;
