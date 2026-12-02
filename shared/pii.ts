/**
 * @fileoverview Protección de datos personales (GDPR) para la investigación doctoral
 *
 * Fuente ÚNICA de los patrones de datos personales y de las funciones de detección
 * y redacción. Se comparte entre el cliente (chat) y el servidor (importador) para
 * que TODO texto que se muestre o almacene reciba exactamente el mismo tratamiento y
 * no exista riesgo de divergencia entre ambos puntos de guardado.
 *
 * Detectamos identificadores personales de alta confianza (DNI/NIE, correos,
 * teléfonos) para evitar falsos positivos que frustren al docente. NO detectamos
 * nombres propios porque generaría demasiados falsos positivos en texto pedagógico.
 * La coincidencia usa el flag global para redactar TODAS las apariciones.
 */

export const PERSONAL_DATA_PATTERNS: RegExp[] = [
  // Correo electrónico
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
  // DNI español: 8 dígitos + letra
  /\b\d{8}\s?[A-Za-z]\b/g,
  // NIE español: X/Y/Z + 7 dígitos + letra
  /\b[XYZxyz]\s?\d{7}\s?[A-Za-z]\b/g,
  // Teléfono español: móvil/fijo de 9 dígitos (6/7/8/9) con separadores opcionales
  /(?:\+34|0034)?[\s.-]?[6789]\d{2}[\s.-]?\d{2}[\s.-]?\d{2}[\s.-]?\d{2}\b/g,
  // Nombre de centro educativo (CEIP, IES, CPR, «Colegio …»)
  /\b(?:CEIP|CEPR|IES|CPR|C\.E\.I\.P\.|[Cc]olegio)\s+(?:[A-ZÁÉÍÓÚ][\wáéíóúñ]+\s?){1,4}/g,
]

/**
 * Comprueba si el texto contiene datos de carácter personal.
 *
 * @param {string} text - Texto a analizar
 * @returns {boolean} true si se detectan datos personales que no deben guardarse
 */
export function containsPersonalData(text: string): boolean {
  // Reiniciamos lastIndex por seguridad al reutilizar regex con flag global
  return PERSONAL_DATA_PATTERNS.some((p) => {
    p.lastIndex = 0
    return p.test(text)
  })
}

/**
 * Sustituye los datos personales detectados por un marcador, de modo que el
 * texto que se muestra y se almacena NUNCA contenga la información sensible.
 *
 * @param {string} text - Texto original
 * @returns {string} Texto con los datos personales redactados
 */
export function redactPersonalData(text: string): string {
  return PERSONAL_DATA_PATTERNS.reduce(
    (acc, p) => acc.replace(p, '[dato personal omitido]'),
    text
  )
}
