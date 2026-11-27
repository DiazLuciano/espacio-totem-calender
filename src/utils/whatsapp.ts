import { BUSINESS_NAME, WHATSAPP_NUMBER } from '../config'

/**
 * Link de WhatsApp al número del espacio. Si no se pasa mensaje, abre el chat
 * con un saludo prellenado.
 */
export function buildWhatsAppLink(
  message = `Hola ${BUSINESS_NAME}, quiero consultar por la disponibilidad del espacio.`,
): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
