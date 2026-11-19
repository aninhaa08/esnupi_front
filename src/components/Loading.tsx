interface LoadingProps {
  size?: 'small' | 'medium' | 'large';
  label?: string;
}

const sizeClasses = {
  small: 'h-4 w-4',
  medium: 'h-8 w-8',
  large: 'h-12 w-12',
};

const Loading = ({ size = 'medium', label = 'Carregando' }: LoadingProps) => (
  <span role="status" aria-label={label} className="inline-flex text-black">
    <svg className={`animate-spin ${sizeClasses[size]}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  </span>
);

export default Loading;
