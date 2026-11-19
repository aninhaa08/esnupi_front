import React from 'react';
import Loading from './Loading';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  type?: 'button' | 'submit' | 'reset';
  isLoading?: boolean;
}

const baseClasses =
  'font-semibold rounded-md transition-colors duration-150 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-purple disabled:opacity-50 disabled:cursor-not-allowed';

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-dark-green hover:bg-dark-green/90 text-white',
  secondary: 'bg-light-green hover:bg-light-green/70 text-black',
  danger: 'border border-danger-dark bg-danger-light hover:bg-danger-main text-black',
  ghost: 'hover:bg-light-blue/40 text-black',
};

const sizeClasses: Record<ButtonSize, string> = {
  small: 'px-2 py-1 text-sm',
  medium: 'px-4 py-2 text-base',
  large: 'px-6 py-3 text-lg',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'medium',
  type = 'button',
  isLoading = false,
  disabled = false,
  className = '',
  ...rest
}: ButtonProps) => (
  <button
    {...rest}
    type={type}
    className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    disabled={disabled || isLoading}
  >
    {isLoading ? (
      <span className="flex items-center gap-2">
        <Loading size="small" />
        Carregando...
      </span>
    ) : (
      children
    )}
  </button>
);

export default Button;