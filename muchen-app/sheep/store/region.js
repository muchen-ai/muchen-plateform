import { defineStore } from 'pinia';
import { DEFAULT_PERIOD_VALUE, replacePeriodValue } from '@/region/shared/period';
import {
  createAiFixture,
  createAlertFixture,
  createOcrFixture,
  createReportingFixture,
} from '@/region/mock';

const useRegionStore = defineStore('region', {
  state: () => ({
    periodValue: DEFAULT_PERIOD_VALUE,
    reporting: createReportingFixture(),
    alerts: createAlertFixture(),
    ocr: createOcrFixture(),
    ai: createAiFixture(),
  }),
  actions: {
    setPeriodValue(periodValue) {
      this.$patch(replacePeriodValue(this.$state, periodValue));
    },
  },
});

export default useRegionStore;
