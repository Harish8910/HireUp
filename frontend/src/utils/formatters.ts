export function formatMinExperience(years: number): string {
  if (!Number.isFinite(years) || years <= 0) {
    return 'Fresher / Entry-Level (No min. experience)';
  }
  if (years < 1) {
    return `Min ${Math.max(1, Math.round(years * 12))}+ mos experience`;
  }
  if (years === 1) {
    return 'Min 1+ yr experience';
  }
  return `Min ${years}+ yrs experience`;
}

export function formatExperienceYears(years: number): string {
  if (!Number.isFinite(years) || years <= 0) {
    return 'Fresher (0 yrs)';
  }
  if (years < 1) {
    return `${Math.max(1, Math.round(years * 12))} mos`;
  }
  if (years === 1) {
    return '1 yr';
  }
  return `${years} yrs`;
}
