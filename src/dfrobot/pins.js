/**
 * Pin choices offered by the mPython V3 board definitions bundled with the
 * desktop app (assets/mpython-web, main bundle):
 *
 *   analog  → read_analog_pin: P0–P3
 *   digital → mpython_v3_digital: P0–P16, P19, P20
 *   pwm     → mpython_v3_pwm: P0–P16
 *   i2c / uart → mpython_v3_all: P0–P16, P19, P20
 *
 * The user-facing field is always the physical interface header (P0…P20),
 * never an I2C device address or a raw register.
 */

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

export const PIN_DOMAINS = {
  analog: range(0, 3),
  digital: range(0, 16).concat([19, 20]),
  pwm: range(0, 16),
  i2c: range(0, 16).concat([19, 20]),
  uart: range(0, 16).concat([19, 20]),
}

/** Block Factory / mPython dropdown options: [[label, value], ...]. */
export function pinOptions(domain) {
  const pins = PIN_DOMAINS[domain]
  if (!pins) throw new Error(`unknown pin domain: ${domain}`)
  return pins.map(pin => [`P${pin}`, String(pin)])
}

/** DSH block catalogue options: [{ value, label }, ...]. */
export function pinOptionObjects(domain) {
  return pinOptions(domain).map(([label, value]) => ({ value, label }))
}

export function domainSupports(domain, pin) {
  return PIN_DOMAINS[domain]?.includes(Number(pin)) ?? false
}
