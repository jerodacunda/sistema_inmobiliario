import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'


export function fmt(dateStr) {
  if (!dateStr) return '—'
  return format(parseISO(dateStr), "dd/MM/yyyy", { locale: es })
}

export function fmtMes(mes, anio) {
  if (!mes || !anio) return '—'
  return `${MESES[mes]} ${anio}`
}