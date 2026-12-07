export type UnitSystem = 'metric' | 'imperial';

const KG_TO_LB = 2.2046226218;
const KM_TO_MI = 0.6213711922;
const ML_TO_OZ = 0.0338140227;

export function formatWeight(kg: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    const lb = Math.round(kg * KG_TO_LB * 10) / 10;
    return `${lb} lb`;
  }
  const rounded = Math.round(kg * 10) / 10;
  return `${rounded} kg`;
}

export function toDisplayWeightValue(kg: number, unitSystem: UnitSystem): number {
  if (unitSystem === 'imperial') {
    return Math.round(kg * KG_TO_LB * 10) / 10;
  }
  return Math.round(kg * 10) / 10;
}

export function fromDisplayWeightToKg(value: number, unitSystem: UnitSystem): number {
  if (unitSystem === 'imperial') {
    return Math.round((value / KG_TO_LB) * 100) / 100;
  }
  return value;
}

export function weightUnitLabel(unitSystem: UnitSystem): 'kg' | 'lb' {
  return unitSystem === 'imperial' ? 'lb' : 'kg';
}

export function formatDistance(km: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    const mi = Math.round(km * KM_TO_MI * 100) / 100;
    return `${mi} mi`;
  }
  const rounded = Math.round(km * 100) / 100;
  return `${rounded} km`;
}

export function distanceUnitLabel(unitSystem: UnitSystem): 'km' | 'mi' {
  return unitSystem === 'imperial' ? 'mi' : 'km';
}

export function fromDisplayDistanceToKm(value: number, unitSystem: UnitSystem): number {
  if (unitSystem === 'imperial') {
    return Math.round((value / KM_TO_MI) * 100) / 100;
  }
  return value;
}

export function formatFluid(ml: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    const oz = Math.round(ml * ML_TO_OZ);
    return `${oz} fl oz`;
  }
  if (ml >= 1000) {
    return `${(ml / 1000).toFixed(2)} L`;
  }
  return `${Math.round(ml)} ml`;
}
