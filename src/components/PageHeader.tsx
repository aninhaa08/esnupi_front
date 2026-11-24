import type { ReactNode } from 'react'

interface PageHeaderProps {
  /** Rótulo pequeno acima do título ("Central de saúde"). */
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}

const PageHeader = ({ eyebrow, title, description, action }: PageHeaderProps) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div className="min-w-0">
      {eyebrow && <p className="text-xs font-medium uppercase tracking-widest text-dark-green">{eyebrow}</p>}
      <h1 className="mt-1 text-2xl font-semibold text-black sm:text-3xl">{title}</h1>
      {description && <p className="mt-1 text-sm text-black/60">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
)

export default PageHeader
