export const DEFAULT_PERIOD_VALUE = '2026-06';

export function replacePeriodValue(state, periodValue) {
  return {
    ...state,
    periodValue,
  };
}
