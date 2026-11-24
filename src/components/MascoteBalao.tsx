import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAppData } from '../hooks/useAppData'
import { describeDueDate, getUrgency, isUrgent, kindMeta, sortByDueDate, urgencyDot } from '../lib/upcoming'
import { petTabPath } from '../pages/pet-detail/tabs'
import Icon from './Icon'

/** Dicas curtas do Esnupi (cabem em três linhas do balão). */
const DICAS = [
  'Pese seu pet uma vez por mês e acompanhe a evolução na aba Peso.',
  'Ao registrar uma vacina, informe a próxima dose: eu aviso quando ela estiver perto.',
  'Clique em um alerta para ir direto ao registro daquele cuidado.',
  'Passe o mouse no meu focinho para ver o que acontece.',
  'Arraste para me girar e clique em mim para trocar o ângulo.',
]

/** Tempo de cada mensagem antes de passar para a próxima. */
const TROCA_MS = 12000

const MENOS_MOVIMENTO = '(prefers-reduced-motion: reduce)'

const Rotulo = ({ children }: { children: ReactNode }) => (
  <span className="block text-[11px] font-medium uppercase tracking-wide text-dark-purple">{children}</span>
)

/**
 * Balão de fala do mascote: primeiro o próximo cuidado (vencido ou dos próximos 7 dias),
 * depois as dicas. Troca sozinho, para quando o mouse ou o foco está nele e tem botão para avançar.
 */
const MascoteBalao = () => {
  const { upcoming, pets, petsLoading } = useAppData()
  const [indice, setIndice] = useState(0)
  const [pausado, setPausado] = useState(false)

  const proximo = sortByDueDate(upcoming.filter((event) => isUrgent(event)))[0]
  const semPet = !petsLoading && pets.length === 0

  const mensagens: ReactNode[] = []
  if (proximo) {
    const urgencia = getUrgency(proximo)
    mensagens.push(
      <Link
        to={petTabPath(proximo.pet_id, kindMeta[proximo.type].tab)}
        className="block rounded-md underline-offset-2 hover:underline"
      >
        <Rotulo>Próximo cuidado</Rotulo>
        <span className="mt-0.5 block truncate font-medium">{proximo.title}</span>
        <span className="flex items-center gap-1.5 text-black/70">
          {urgencyDot[urgencia] && (
            <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${urgencyDot[urgencia]}`} />
          )}
          <span className="truncate">
            {proximo.pet_name} · {describeDueDate(proximo)}
          </span>
        </span>
      </Link>,
    )
  }
  if (semPet) {
    mensagens.push(
      <>
        <Rotulo>Vamos começar?</Rotulo>
        <span className="mt-0.5 block">Cadastre seu primeiro pet para liberar Saúde e Nutrição.</span>
        <Link to="/pets/novo" className="font-medium text-dark-green underline-offset-2 hover:underline">
          Adicionar pet
        </Link>
      </>,
    )
  }
  DICAS.forEach((dica) =>
    mensagens.push(
      <>
        <Rotulo>Dica</Rotulo>
        <span className="mt-0.5 block">{dica}</span>
      </>,
    ),
  )

  useEffect(() => {
    if (pausado || window.matchMedia?.(MENOS_MOVIMENTO).matches) return
    const timer = window.setInterval(() => setIndice((atual) => atual + 1), TROCA_MS)
    return () => window.clearInterval(timer)
  }, [pausado])

  return (
    <div
      className="relative mx-1 mb-1 mt-2 shrink-0 rounded-2xl border border-light-purple bg-white px-3 py-2 text-xs text-black shadow-sm"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      {/* Ponta do balão, apontando para o mascote */}
      <span
        aria-hidden="true"
        className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-l border-t border-light-purple bg-white"
      />
      <div aria-live="polite" className="h-[4.5rem] overflow-hidden pr-6 leading-4">
        {mensagens[indice % mensagens.length]}
      </div>
      <button
        type="button"
        onClick={() => setIndice((atual) => atual + 1)}
        aria-label="Próxima mensagem do Esnupi"
        className="absolute bottom-1.5 right-1.5 rounded-full p-1 text-dark-purple hover:bg-light-purple/30"
      >
        <Icon name="chevronRight" className="h-4 w-4" />
      </button>
    </div>
  )
}

export default MascoteBalao
