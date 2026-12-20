export interface ExperienceInfo {
  years: number;
  months: number;
  decimal: string;
  numericDecimal: number;
  durationText: string;
  label: string;
  sinceLabel: string;
}

const CAREER_START = new Date(2023, 4); // May 2023 (month is 0-indexed)

export function getExperienceInfo(now: Date = new Date()): ExperienceInfo {
  let years = now.getFullYear() - CAREER_START.getFullYear();
  let months = now.getMonth() - CAREER_START.getMonth();

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years < 0) {
    years = 0;
    months = 0;
  }

  const decimalValue = Number((years + months / 12).toFixed(1));
  const decimal = `${years}.${months}`;
  const yearUnit = years === 1 ? 'year' : 'years';
  const monthUnit = months === 1 ? 'month' : 'months';
  const durationParts: string[] = [];

  if (years > 0 || months === 0) {
    durationParts.push(`${years} ${yearUnit}`);
  }
  if (months > 0) {
    durationParts.push(`${months} ${monthUnit}`);
  }

  return {
    years,
    months,
    decimal,
    numericDecimal: decimalValue,
    durationText: durationParts.join(' '),
    label: `${decimal} Years`,
    sinceLabel: 'May 2023 – Present',
  };
}
