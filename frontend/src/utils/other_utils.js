export function emojiFP(forma_pago) {
  return forma_pago === 'TRANSFERENCIA' ? '📲' : '💵'
}



export function diasColor(dias) {
  if (dias <= 15) return 'danger'
  if (dias <= 30) return 'warn'
  return 'ok'
}