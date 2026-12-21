/**
 * Server-side switch for real statement conversion.
 * Defaults to disabled in production unless explicitly set to "true".
 */
export function realConversionEnabled(): boolean {
  const flag = process.env.ENABLE_REAL_CONVERSION;
  if (flag === "true") return true;
  if (flag === "false") return false;
  return process.env.NODE_ENV !== "production";
}
