'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'

function mesAtualParam() {
  const hoje = new Date()
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`
}

function deslocarMes(mesParam: string, deslocamento: number) {
  const [ano, mes] = mesParam.split('-').map(Number)
  const novaData = new Date(ano, mes - 1 + deslocamento, 1)
  return `${novaData.getFullYear()}-${String(novaData.getMonth() + 1).padStart(2, '0')}`
}

function formatarMes(mesParam: string) {
  const [ano, mes] = mesParam.split('-').map(Number)

  return new Date(ano, mes - 1, 1).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  })
}

type SeletorInterativoProps = {
  mesInicial: string
  pathname: string
  queryAtual: string
}

function SeletorInterativo({ mesInicial, pathname, queryAtual }: SeletorInterativoProps) {
  const router = useRouter()
  const [mesVisual, setMesVisual] = useState(mesInicial)
  const ultimoMesSolicitado = useRef(mesInicial)
  const [carregando, iniciarTransicao] = useTransition()

  function criarUrl(mes: string) {
    const params = new URLSearchParams(queryAtual)
    params.set('mes', mes)
    return `${pathname}?${params.toString()}`
  }

  useEffect(() => {
    router.prefetch(criarUrl(deslocarMes(mesInicial, -1)))
    router.prefetch(criarUrl(deslocarMes(mesInicial, 1)))
  // A URL base muda junto com a chave do componente.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mesInicial])

  function navegar(direcao: 'anterior' | 'proximo') {
    const novoMes = deslocarMes(ultimoMesSolicitado.current, direcao === 'anterior' ? -1 : 1)

    ultimoMesSolicitado.current = novoMes
    setMesVisual(novoMes)

    iniciarTransicao(() => {
      router.push(criarUrl(novoMes))
    })
  }

  return (
    <div
      className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start"
      aria-busy={carregando}
    >
      <button
        type="button"
        onClick={() => navegar('anterior')}
        aria-label="Competência anterior"
        className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-transparent text-[#6B7280] transition-[background-color,color,box-shadow,transform] duration-150 hover:border-gray-200 hover:bg-white hover:text-blue-600 hover:shadow-lg active:scale-95 active:border-blue-200 active:bg-blue-50 active:text-blue-700 active:shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
      >
        <ChevronLeft size={20} strokeWidth={2.25} />
      </button>

      <span className={`min-w-0 flex-1 text-center text-sm font-medium capitalize text-[#111827] transition-opacity sm:min-w-[140px] sm:flex-none ${carregando ? 'opacity-60' : 'opacity-100'}`}>
        {formatarMes(mesVisual)}
        <span className="sr-only" aria-live="polite">
          {carregando ? ' Atualizando dados' : ''}
        </span>
      </span>

      <button
        type="button"
        onClick={() => navegar('proximo')}
        aria-label="Próxima competência"
        className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-transparent text-[#6B7280] transition-[background-color,color,box-shadow,transform] duration-150 hover:border-gray-200 hover:bg-white hover:text-blue-600 hover:shadow-lg active:scale-95 active:border-blue-200 active:bg-blue-50 active:text-blue-700 active:shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
      >
        <ChevronRight size={20} strokeWidth={2.25} />
      </button>
    </div>
  )
}

export default function SeletorMes() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const mesParam = searchParams.get('mes') ?? mesAtualParam()

  return (
    <SeletorInterativo
      key={mesParam}
      mesInicial={mesParam}
      pathname={pathname}
      queryAtual={searchParams.toString()}
    />
  )
}
