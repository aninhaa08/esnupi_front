import type { SelectOption } from './Select';
import type { MedicationRecord } from '../types';
import { deleteRecord, saveRecord } from '../api/petRecords';
import { emptyToNull, idOrNull, labelFor } from '../lib/utils';
import RecordTabs from './RecordTabs';
import type { RecordField, FormValues } from './RecordTabs';

interface MedicationRecordsTabProps {
  petId: number;
  records: MedicationRecord[];
  isLoading: boolean;
  loadError?: string | null;
  medications: SelectOption[];
  onChanged: () => void;
}

const fields: RecordField<MedicationRecord>[] = [
  { name: 'medication_id', label: 'Medicamento', required: true },
  { name: 'dosage', label: 'Dosagem', required: true },
  { name: 'administration_date', label: 'Data da administração', type: 'date', required: true },
  { name: 'next_dose_date', label: 'Próxima dose', type: 'date' },
];

const MedicationRecordsTab = ({
  petId,
  records,
  isLoading,
  loadError,
  medications,
  onChanged,
}: MedicationRecordsTabProps) => {
  const path = `/pets/${petId}/medications`;

  const tabFields = fields.map((field) =>
    field.name === 'medication_id' ? { ...field, options: medications } : field,
  );

  const handleSave = async (values: FormValues, record: MedicationRecord | null) => {
    await saveRecord(path, record?.id ?? null, {
      medication_id: idOrNull(values.medication_id),
      dosage: values.dosage,
      administration_date: values.administration_date,
      next_dose_date: emptyToNull(values.next_dose_date),
    });
    onChanged();
  };

  const handleDelete = async (record: MedicationRecord) => {
    await deleteRecord(path, record.id);
    onChanged();
  };

  return (
    <RecordTabs<MedicationRecord>
      title="Medicamentos"
      description="Medicamentos administrados e a data da próxima dose."
      records={records}
      isLoading={isLoading}
      loadError={loadError}
      fields={tabFields}
      getTitle={(record) => record.medication_name ?? labelFor(medications, record.medication_id)}
      getSubtitle={(record) =>
        `${record.dosage} · administrado em ${record.administration_date}${record.next_dose_date ? ` · próxima dose ${record.next_dose_date}` : ''}`
      }
      onSave={handleSave}
      onDelete={handleDelete}
    />
  );
};

export default MedicationRecordsTab;
