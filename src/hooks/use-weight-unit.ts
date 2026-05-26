import { useAuthStore } from '../store/authStore';

/**
 * Returns the current user's preferred weight unit and a formatter.
 * Use this everywhere weights are displayed so the unit toggle
 * propagates instantly across the whole app.
 */
export function useWeightUnit() {
  const weightUnit = useAuthStore(
    (s) => s.currentUser?.settings?.weightUnit ?? 'kg'
  );

  /**
   * Convert a kg value to the user's preferred unit and format it.
   * All weights in the data layer are stored in kg.
   */
  const formatWeight = (kg: number): string => {
    if (weightUnit === 'lbs') {
      const lbs = kg * 2.20462;
      return `${lbs % 1 === 0 ? Math.round(lbs) : lbs.toFixed(1)} lbs`;
    }
    return `${kg % 1 === 0 ? kg : kg.toFixed(1)} kg`;
  };

  /**
   * Convert a kg value to the user's unit (raw number, no label).
   */
  const toDisplayUnit = (kg: number): number => {
    if (weightUnit === 'lbs') return Math.round(kg * 2.20462 * 10) / 10;
    return kg;
  };

  return { weightUnit, formatWeight, toDisplayUnit };
}
