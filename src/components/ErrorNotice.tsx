interface ErrorNoticeProps {
  message: string
  onRetry?: () => void
}

const ErrorNotice = ({ message, onRetry }: ErrorNoticeProps) => (
  <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger-main bg-danger-light p-4 text-sm text-black">
    <span>{message}</span>
    {onRetry && (
      <button type="button" onClick={onRetry} className="font-medium underline underline-offset-2">
        Tentar novamente
      </button>
    )}
  </div>
)

export default ErrorNotice
