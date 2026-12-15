/**
 * Formats a numeric value with its Hebrew unit in natural, grammatically correct Hebrew.
 */
export function formatHebrewValue(value: number, unit: string): string {
  if (unit === 'שנה') {
    if (value < 0) return `${Math.abs(value)} לפנה״ס`;
    return `שנת ${value}`;
  }

  if (unit === 'שנים') {
    if (value === 1) return 'שנה אחת';
    if (value === 2) return 'שנתיים';
    if (Number.isInteger(value) && value > 10) return `${value} שנה`;
    return `${value} שנים`;
  }

  if (unit === 'ימים') {
    if (value === 1) return 'יום אחד';
    if (value === 2) return 'יומיים';
    if (Number.isInteger(value) && value > 10) return `${value} יום`;
    return `${value} ימים`;
  }

  if (unit === 'עונות') {
    if (value === 1) return 'עונה אחת';
    if (value === 2) return 'שתי עונות';
    return `${value} עונות`;
  }

  if (unit === 'זכיות') {
    if (value === 1) return 'זכייה אחת';
    if (value === 2) return 'שתי זכיות';
    return `${value} זכיות`;
  }

  if (unit === '° צפון') {
    return `${value}°`;
  }

  return `${value.toLocaleString()} ${unit}`;
}
