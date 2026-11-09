import { useEffect, useState } from 'react'
import { api } from './api/client'

export default function App() {
  const [status, setStatus] = useState<string>('carregando...')

  useEffect(() => {
    api<{ status: string }>('/health')
      .then((d) => setStatus(d.status))
      .catch(() => setStatus('erro'))
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <h1 className="text-3xl font-bold text-white">
        API: <span className="text-emerald-400">{status}</span>
      </h1>
    </div>
  )
}