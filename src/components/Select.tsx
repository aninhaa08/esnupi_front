import { useId } from 'react';
import type { SelectHTMLAttributes } from 'react';

export interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
}

const Select = ({ label, options, placeholder, error, id, className = '', ...rest }: SelectProps) => {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;

  return (
    <div>
      <label htmlFor={selectId} className="block text-sm font-medium text-black/80">
        {label}
      </label>
      <select
        {...rest}
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`mt-1 block w-full rounded-md border bg-white p-2 text-black focus:border-dark-purple focus:ring-dark-purple ${
          error ? 'border-danger-dark' : 'border-dark-blue/60'
        } ${className}`}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} className="mt-1 flex items-center gap-1.5 text-sm text-black">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-danger-dark" />
          {error}
        </p>
      )}
    </div>
  );
};

export default Select;
