import type { Diet } from '../types';
import { deleteRecord, saveRecord } from '../api/petRecords';
import { emptyToNull } from '../lib/utils';
import RecordTabs from './RecordTabs';
import type { RecordField, FormValues } from './RecordTabs';

interface DietTabProps {
  petId: number;
  records: Diet[];
  isLoading: boolean;
  loadError?: string | null;
  onChanged: () => void;
}

const fields: RecordField<Diet>[] = [
  { name: 'food_description', label: 'Alimento ou ração', required: true },
  { name: 'daily_amount', label: 'Quantidade diária' },
  { name: 'start_date', label: 'Data de início', type: 'date', required: true },
  { name: 'end_date', label: 'Data de fim', type: 'date' },
];

const DietTab = ({ petId, records, isLoading, loadError, onChanged }: DietTabProps) => {
  const path = `/pets/${petId}/diets`;

  const handleSave = async (values: FormValues, record: Diet | null) => {
    await saveRecord(path, record?.id ?? null, {
      food_description: values.food_description,
      daily_amount: emptyToNull(values.daily_amount),
      start_date: values.start_date,
      end_date: emptyToNull(values.end_date),
    });
    onChanged();
  };

  const handleDelete = async (record: Diet) => {
    await deleteRecord(path, record.id);
    onChanged();
  };

  return (
    <RecordTabs<Diet>
      title="Dieta"
      description="Alimentação do pet e o período em que cada dieta vale."
      records={records}
      isLoading={isLoading}
      loadError={loadError}
      fields={fields}
      getTitle={(record) => record.food_description}
      getSubtitle={(record) => `Início: ${record.start_date}${record.end_date ? ` · Fim: ${record.end_date}` : ''}`}
      onSave={handleSave}
      onDelete={handleDelete}
    />
  );
};

export default DietTab;
