import { BUSINESS_NAME, WHATSAPP_NUMBER } from '../config'
import { formatLongDate } from './date'

/**
 * Arma el mensaje prellenado para consultar un turno libre.
 * Ejemplo: "Hola, quiero consultar por el turno del 25 de noviembre de 2026
 * de 16:00 a 18:00 en Espacio Totem."
 */
export function buildWhatsAppMessage(date: string, start: string, end: string): string {
  return `Hola, quiero consultar por el turno del ${formatLongDate(date)} de ${start} a ${end} en ${BUSINESS_NAME}.`
}

/** Link a wa.me con el mensaje prellenado y correctamente codificado. */
export function buildWhatsAppLink(date: string, start: string, end: string): string {
  const message = encodeURIComponent(buildWhatsAppMessage(date, start, end))
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`
}
