import type { SelectOption } from './Select';
import type { GroomingRecord } from '../types';
import { deleteRecord, saveRecord } from '../api/petRecords';
import { emptyToNull, idOrNull, localInputToIso } from '../lib/utils';
import RecordTabs from './RecordTabs';
import type { RecordField, FormValues } from './RecordTabs';

interface GroomingRecordsTabProps {
  petId: number;
  records: GroomingRecord[];
  isLoading: boolean;
  loadError?: string | null;
  providers: SelectOption[];
  onChanged: () => void;
}

const fields: RecordField<GroomingRecord>[] = [
  { name: 'service_type', label: 'Serviço', required: true },
  { name: 'service_date', label: 'Data e hora', type: 'datetime-local', required: true },
  { name: 'provider_id', label: 'Prestador' },
  { name: 'next_appointment_date', label: 'Próximo agendamento', type: 'date' },
];

const GroomingRecordsTab = ({
  petId,
  records,
  isLoading,
  loadError,
  providers,
  onChanged,
}: GroomingRecordsTabProps) => {
  const path = `/pets/${petId}/grooming-records`;

  const tabFields = fields.map((field) =>
    field.name === 'provider_id' ? { ...field, options: providers } : field,
  );

  const handleSave = async (values: FormValues, record: GroomingRecord | null) => {
    await saveRecord(path, record?.id ?? null, {
      service_type: values.service_type,
      service_date: localInputToIso(values.service_date),
      provider_id: idOrNull(values.provider_id),
      next_appointment_date: emptyToNull(values.next_appointment_date),
    });
    onChanged();
  };

  const handleDelete = async (record: GroomingRecord) => {
    await deleteRecord(path, record.id);
    onChanged();
  };

  return (
    <RecordTabs<GroomingRecord>
      title="Banho e tosa"
      description="Serviços de banho e tosa e o próximo agendamento."
      records={records}
      isLoading={isLoading}
      loadError={loadError}
      fields={tabFields}
      getTitle={(record) => record.service_type}
      getSubtitle={(record) => new Date(record.service_date).toLocaleString('pt-BR')}
      onSave={handleSave}
      onDelete={handleDelete}
    />
  );
};

export default GroomingRecordsTab;
