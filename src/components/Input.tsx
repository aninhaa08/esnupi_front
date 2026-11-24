import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const Input = ({ label, error, id, className = '', ...rest }: InputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-medium text-black/80">
        {label}
      </label>
      <input
        {...rest}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`mt-1 block w-full rounded-md border p-2 text-black focus:border-dark-purple focus:ring-dark-purple ${
          error ? 'border-danger-dark' : 'border-dark-blue/60'
        } ${className}`}
      />
      {error && (
        <p id={errorId} className="mt-1 flex items-center gap-1.5 text-sm text-black">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-danger-dark" />
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
