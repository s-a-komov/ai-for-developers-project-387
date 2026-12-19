export const GUEST_NAME_MAX_LENGTH = 80
export const TOPIC_MAX_LENGTH = 200
export const PHONE_MIN_DIGITS = 10
export const PHONE_MAX_DIGITS = 15

/** `+`, затем цифра; разделители между цифрами допускаются. */
export const PHONE_PATTERN = /^\+\d[\d\s()-]*$/

/** Тексты ошибок полей записи; клиент и сервер используют одни правила. */
export const BOOKING_MESSAGES = {
  guestNameRequired: 'Укажите имя',
  guestNameTooLong: `Имя не длиннее ${GUEST_NAME_MAX_LENGTH} символов`,
  phoneRequired: 'Укажите телефон',
  phoneFormat: 'Телефон в формате +7 900 123-45-67',
  topicRequired: 'Укажите тему разговора',
  topicTooLong: `Тема не длиннее ${TOPIC_MAX_LENGTH} символов`,
} as const

export type GuestFieldErrors = Partial<Record<'guestName' | 'phone', string>>
export type BookingFieldErrors = GuestFieldErrors & { topic?: string }

export interface GuestDetails {
  guestName: string
  phone: string
}

export interface BookingDetails extends GuestDetails {
  topic: string
}

export type GuestValidation =
  | { ok: true; guest: GuestDetails }
  | { ok: false; fields: GuestFieldErrors }

export type BookingValidation =
  | { ok: true; booking: BookingDetails }
  | { ok: false; fields: BookingFieldErrors }

/**
 * Проверяет имя и телефон гостя и приводит их к каноническому виду:
 * имя обрезано по краям, телефон — `+` и цифры.
 */
export function validateGuestDetails(input: {
  guestName?: unknown
  phone?: unknown
}): GuestValidation {
  const fields: GuestFieldErrors = {}
  const guestName =
    typeof input.guestName === 'string' ? input.guestName.trim() : ''
  const rawPhone = typeof input.phone === 'string' ? input.phone.trim() : ''

  if (!guestName) {
    fields.guestName = BOOKING_MESSAGES.guestNameRequired
  } else if (guestName.length > GUEST_NAME_MAX_LENGTH) {
    fields.guestName = BOOKING_MESSAGES.guestNameTooLong
  }

  let phone: string | undefined
  if (!rawPhone) {
    fields.phone = BOOKING_MESSAGES.phoneRequired
  } else {
    const digits = rawPhone.replace(/\D/g, '')
    if (
      !PHONE_PATTERN.test(rawPhone) ||
      digits.length < PHONE_MIN_DIGITS ||
      digits.length > PHONE_MAX_DIGITS
    ) {
      fields.phone = BOOKING_MESSAGES.phoneFormat
    } else {
      phone = `+${digits}`
    }
  }

  if (Object.keys(fields).length > 0 || !guestName || !phone) {
    return { ok: false, fields }
  }

  return { ok: true, guest: { guestName, phone } }
}

/**
 * Проверяет поля записи: имя, телефон гостя и обязательную тему разговора.
 * Тема обрезается по краям; длина проверяется после trim.
 */
export function validateBookingDetails(input: {
  guestName?: unknown
  phone?: unknown
  topic?: unknown
}): BookingValidation {
  const fields: BookingFieldErrors = {}
  const guest = validateGuestDetails({
    guestName: input.guestName,
    phone: input.phone,
  })

  if (!guest.ok) {
    Object.assign(fields, guest.fields)
  }

  const topic = typeof input.topic === 'string' ? input.topic.trim() : ''

  if (!topic) {
    fields.topic = BOOKING_MESSAGES.topicRequired
  } else if (topic.length > TOPIC_MAX_LENGTH) {
    fields.topic = BOOKING_MESSAGES.topicTooLong
  }

  if (!guest.ok || Object.keys(fields).length > 0 || !topic) {
    return { ok: false, fields }
  }

  return { ok: true, booking: { ...guest.guest, topic } }
}
