export const onlyNumbers = (value) =>
  value.replace(/\D/g, '')

export const phoneChars = (value) =>
  value.replace(/[^\d+]/g, '')

export const cleanCUIT = (value) =>
  value.replace(/\D/g, '').slice(0, 11)

export const formatCUIT = (value) => {
  const digits = cleanCUIT(value)

  if (digits.length <= 2)
    return digits

  if (digits.length <= 10)
    return `${digits.slice(0, 2)}-${digits.slice(2)}`

  return `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10)}`
}