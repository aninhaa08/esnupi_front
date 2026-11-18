import type { SelectOption } from './Select';
import type { VaccineRecord } from '../types';
import { deleteRecord, saveRecord } from '../api/petRecords';
import { emptyToNull, idOrNull, labelFor } from '../lib/utils';
import RecordTabs from './RecordTabs';
import type { RecordField, FormValues } from './RecordTabs';

interface VaccineRecordsTabProps {
  petId: number;
  records: VaccineRecord[];
  isLoading: boolean;
  loadError?: string | null;
  vaccines: SelectOption[];
  providers: SelectOption[];
  onChanged: () => void;
}

const fields: RecordField<VaccineRecord>[] = [
  { name: 'vaccine_id', label: 'Vacina', required: true },
  { name: 'administered_date', label: 'Data da aplicação', type: 'date', required: true },
  { name: 'next_dose_date', label: 'Próxima dose', type: 'date' },
  { name: 'provider_id', label: 'Prestador' },
];

const VaccineRecordsTab = ({
  petId,
  records,
  isLoading,
  loadError,
  vaccines,
  providers,
  onChanged,
}: VaccineRecordsTabProps) => {
  const path = `/pets/${petId}/vaccines`;

  const tabFields = fields.map((field) => {
    if (field.name === 'vaccine_id') return { ...field, options: vaccines };
    if (field.name === 'provider_id') return { ...field, options: providers };
    return field;
  });

  const handleSave = async (values: FormValues, record: VaccineRecord | null) => {
    await saveRecord(path, record?.id ?? null, {
      vaccine_id: idOrNull(values.vaccine_id),
      administered_date: values.administered_date,
      next_dose_date: emptyToNull(values.next_dose_date),
      provider_id: idOrNull(values.provider_id),
    });
    onChanged();
  };

  const handleDelete = async (record: VaccineRecord) => {
    await deleteRecord(path, record.id);
    onChanged();
  };

  return (
    <RecordTabs<VaccineRecord>
      title="Vacinas"
      description="Vacinas aplicadas no pet e a data da próxima dose."
      records={records}
      isLoading={isLoading}
      loadError={loadError}
      fields={tabFields}
      getTitle={(record) => record.vaccine_name ?? labelFor(vaccines, record.vaccine_id)}
      getSubtitle={(record) =>
        `Aplicada em ${record.administered_date}${record.next_dose_date ? ` · próxima dose ${record.next_dose_date}` : ''}`
      }
      onSave={handleSave}
      onDelete={handleDelete}
    />
  );
};

export default VaccineRecordsTab;
