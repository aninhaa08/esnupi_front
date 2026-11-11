import type { SelectOption } from './Select';
import type { VetVisit } from '../types';
import { deleteRecord, saveRecord } from '../api/petRecords';
import { emptyToNull, idOrNull, localInputToIso } from '../lib/utils';
import RecordTabs from './RecordTabs';
import type { RecordField, FormValues } from './RecordTabs';

interface VetVisitsTabProps {
  petId: number;
  records: VetVisit[];
  isLoading: boolean;
  loadError?: string | null;
  providers: SelectOption[];
  onChanged: () => void;
}

const fields: RecordField<VetVisit>[] = [
  { name: 'visit_date', label: 'Data e hora da consulta', type: 'datetime-local', required: true },
  { name: 'provider_id', label: 'Veterinário ou clínica' },
  { name: 'reason', label: 'Motivo', required: true },
  { name: 'diagnosis', label: 'Diagnóstico' },
];

const VetVisitsTab = ({ petId, records, isLoading, loadError, providers, onChanged }: VetVisitsTabProps) => {
  const path = `/pets/${petId}/vet-visits`;

  const tabFields = fields.map((field) =>
    field.name === 'provider_id' ? { ...field, options: providers } : field,
  );

  const handleSave = async (values: FormValues, record: VetVisit | null) => {
    await saveRecord(path, record?.id ?? null, {
      visit_date: localInputToIso(values.visit_date),
      provider_id: idOrNull(values.provider_id),
      reason: values.reason,
      diagnosis: emptyToNull(values.diagnosis),
    });
    onChanged();
  };

  const handleDelete = async (record: VetVisit) => {
    await deleteRecord(path, record.id);
    onChanged();
  };

  return (
    <RecordTabs<VetVisit>
      title="Consultas"
      description="Consultas veterinárias, com motivo e diagnóstico."
      records={records}
      isLoading={isLoading}
      loadError={loadError}
      fields={tabFields}
      getTitle={(record) => record.reason}
      getSubtitle={(record) => `${new Date(record.visit_date).toLocaleString('pt-BR')}`}
      onSave={handleSave}
      onDelete={handleDelete}
    />
  );
};

export default VetVisitsTab;
