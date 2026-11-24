import { useCallback, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { ApiError } from '../api/client';
import { isoToLocalInput } from '../lib/utils';
import Button from './Button';
import EmptyState from './EmptyState';
import Input from './Input';
import Loading from './Loading';
import Modal from './Modal';
import Select from './Select';
import type { SelectOption } from './Select';
import Toast from './Toast';

export interface RecordField<T> {
  name: keyof T & string;
  label: string;
  type?: 'text' | 'date' | 'datetime-local' | 'number';
  required?: boolean;
  options?: SelectOption[];
  /** Limites do input (ex.: passo do número, data máxima). */
  step?: string;
  min?: string;
  max?: string;
}

export type FormValues = Record<string, string>;

interface RecordTabsProps<T extends { id: number }> {
  title: string;
  description: string;
  records: T[];
  isLoading: boolean;
  loadError?: string | null;
  fields: RecordField<T>[];
  getTitle: (record: T) => string;
  getSubtitle?: (record: T) => string;
  onSave: (values: FormValues, record: T | null) => Promise<void>;
  onDelete?: (record: T) => Promise<void>;
  /** Texto do botão de criar. Padrão: "Novo registro". */
  newLabel?: string;
  /** Valores iniciais do formulário de um registro novo (ex.: data de hoje). */
  getNewValues?: () => FormValues;
  /** Conteúdo extra entre o botão de criar e a lista (ex.: resumo e gráfico). */
  children?: ReactNode;
}

const toFormValue = (value: unknown, type?: RecordField<unknown>['type']): string => {
  if (value === null || value === undefined) return '';
  const text = String(value);
  if (type === 'date') return text.slice(0, 10);
  if (type === 'datetime-local') return isoToLocalInput(text);
  return text;
};

const buildFormValues = <T,>(record: T | null, fields: RecordField<T>[]): FormValues => {
  const values: FormValues = {};
  for (const field of fields) {
    values[field.name] = record ? toFormValue(record[field.name], field.type) : '';
  }
  return values;
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    return 'Não foi possível salvar. Verifique os dados e tente novamente.';
  }
  return 'Não foi possível salvar. Verifique sua conexão e tente novamente.';
};

/**
 * Lista de registros de um pet com modal de criação e edição.
 * Os dados e o refetch ficam com o componente pai, que passa `records` e trata `onSave`.
 */
const RecordTabs = <T extends { id: number }>({
  title,
  description,
  records,
  isLoading,
  loadError,
  fields,
  getTitle,
  getSubtitle,
  onSave,
  onDelete,
  newLabel = 'Novo registro',
  getNewValues,
  children,
}: RecordTabsProps<T>) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<T | null>(null);
  const [formValues, setFormValues] = useState<FormValues>({});
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null);

  const clearToast = useCallback(() => setToast(null), []);

  const openModal = (record: T | null) => {
    setEditingRecord(record);
    setFormValues({ ...buildFormValues(record, fields), ...(record ? {} : getNewValues?.()) });
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = useCallback(() => setIsModalOpen(false), []);

  const handleFieldChange = (name: string, value: string) => {
    setFormValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setFormError(null);
    try {
      await onSave(formValues, editingRecord);
      setIsModalOpen(false);
      setToast({ message: 'Registro salvo com sucesso.', variant: 'success' });
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingRecord || !onDelete) return;
    if (!window.confirm('Excluir este registro? Esta ação não pode ser desfeita.')) return;
    setIsSaving(true);
    setFormError(null);
    try {
      await onDelete(editingRecord);
      setIsModalOpen(false);
      setToast({ message: 'Registro excluído.', variant: 'success' });
    } catch {
      setFormError('Não foi possível excluir. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  const renderList = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center py-8">
          <Loading size="large" label={`Carregando ${title.toLowerCase()}`} />
        </div>
      );
    }

    if (loadError) {
      return (
        <p role="alert" className="rounded-md border border-danger-main bg-danger-light p-4 text-sm text-black">
          {loadError}
        </p>
      );
    }

    if (records.length === 0) {
      return (
        <EmptyState
          title={`Nenhum registro de ${title.toLowerCase()}`}
          description="Use o botão acima para adicionar o primeiro."
        />
      );
    }

    return (
      <ul className="space-y-4">
        {records.map((record) => (
          <li
            key={record.id}
            className="flex items-center justify-between rounded-lg border border-light-purple/60 p-4 transition-colors hover:bg-light-blue/40"
          >
            <div>
              <h3 className="text-lg font-semibold text-black">{getTitle(record)}</h3>
              {getSubtitle && <p className="text-sm text-black/60">{getSubtitle(record)}</p>}
            </div>
            <Button variant="primary" size="small" onClick={() => openModal(record)}>
              Ver/Editar
            </Button>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold text-black">{title}</h2>
        <p className="mt-1 text-black/60">{description}</p>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => openModal(null)} disabled={isLoading || isSaving}>
          {newLabel}
        </Button>
      </div>

      {children}

      <div>{renderList()}</div>

      <Modal
        isOpen={isModalOpen}
        title={editingRecord ? 'Editar registro' : 'Novo registro'}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) =>
            field.options ? (
              <Select
                key={field.name}
                label={field.label}
                options={field.options}
                placeholder="Selecione"
                required={field.required}
                value={formValues[field.name] ?? ''}
                onChange={(event) => handleFieldChange(field.name, event.target.value)}
              />
            ) : (
              <Input
                key={field.name}
                label={field.label}
                type={field.type ?? 'text'}
                required={field.required}
                step={field.step}
                min={field.min}
                max={field.max}
                value={formValues[field.name] ?? ''}
                onChange={(event) => handleFieldChange(field.name, event.target.value)}
              />
            ),
          )}

          {formError && (
            <p role="alert" className="text-sm text-black">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-4">
            <div>
              {editingRecord && onDelete && (
                <Button variant="danger" onClick={handleDelete} disabled={isSaving}>
                  Excluir
                </Button>
              )}
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" onClick={closeModal}>
                Cancelar
              </Button>
              <Button type="submit" isLoading={isSaving}>
                Salvar registro
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      {toast && <Toast message={toast.message} variant={toast.variant} onClose={clearToast} />}
    </div>
  );
};

export default RecordTabs;
