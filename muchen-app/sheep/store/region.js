import { defineStore } from 'pinia';
import { DEFAULT_PERIOD_VALUE, replacePeriodValue } from '@/region/shared/period';

const useRegionStore = defineStore('region', {
  state: () => ({
    periodValue: DEFAULT_PERIOD_VALUE,
  }),
  actions: {
    setPeriodValue(periodValue) {
      this.$patch(replacePeriodValue(this.$state, periodValue));
    },
  },
});

export default useRegionStore;
