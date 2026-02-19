// Estados válidos de orden de trabajo
export const STATUSES = {
  RECIBIDA: 'RECIBIDA',
  DIAGNOSTICO: 'DIAGNOSTICO',
  EN_PROCESO: 'EN_PROCESO',
  LISTA: 'LISTA',
  ENTREGADA: 'ENTREGADA',
  CANCELADA: 'CANCELADA'
}

// Flujo de estados válidos
export const STATUS_FLOW = {
  [STATUSES.RECIBIDA]: [STATUSES.DIAGNOSTICO, STATUSES.CANCELADA],
  [STATUSES.DIAGNOSTICO]: [STATUSES.EN_PROCESO, STATUSES.CANCELADA],
  [STATUSES.EN_PROCESO]: [STATUSES.LISTA, STATUSES.CANCELADA],
  [STATUSES.LISTA]: [STATUSES.ENTREGADA, STATUSES.CANCELADA],
  [STATUSES.ENTREGADA]: [], // No se puede cambiar desde ENTREGADA
  [STATUSES.CANCELADA]: [] // No se puede cambiar desde CANCELADA
}

// Obtener los siguientes estados válidos desde un estado actual
export const getNextValidStatuses = (currentStatus) => {
  return STATUS_FLOW[currentStatus] || []
}

// Verificar si una transición es válida
export const isValidTransition = (fromStatus, toStatus) => {
  const validNextStatuses = getNextValidStatuses(fromStatus)
  return validNextStatuses.includes(toStatus)
}

// Etiquetas en español para los estados
export const STATUS_LABELS = {
  [STATUSES.RECIBIDA]: 'Recibida',
  [STATUSES.DIAGNOSTICO]: 'En Diagnóstico',
  [STATUSES.EN_PROCESO]: 'En Proceso',
  [STATUSES.LISTA]: 'Lista',
  [STATUSES.ENTREGADA]: 'Entregada',
  [STATUSES.CANCELADA]: 'Cancelada'
}

// Clases CSS para los badges
export const STATUS_BADGE_CLASSES = {
  [STATUSES.RECIBIDA]: 'badge-received',
  [STATUSES.DIAGNOSTICO]: 'badge-diagnosis',
  [STATUSES.EN_PROCESO]: 'badge-in-progress',
  [STATUSES.LISTA]: 'badge-ready',
  [STATUSES.ENTREGADA]: 'badge-delivered',
  [STATUSES.CANCELADA]: 'badge-cancelled'
}
