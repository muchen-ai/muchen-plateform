import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  createDemoIndicators,
  createIndicatorSummary,
} from './shared/indicator-demo';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('regional indicators page', () => {
  it('uses a single status strip instead of three nested metric cards', () => {
    const source = readSource('pages/region/indicators.vue');

    [
      'indicator-summary',
      'indicator-summary__status-strip',
      'indicator-summary__status-total',
      'indicator-summary__status-item',
      'indicator-summary__status-value',
      "'is-missing': summary.missing > 0",
      '已采集',
      '待补齐',
      'indicator-summary__completion-count',
      'indicator-toolbar',
      'indicator-card',
      'indicator-card__value',
      'indicator-card__progress',
      '<su-progress',
      ':no-data="true"',
      '<su-tabs',
      '<uni-easyinput',
      '<uni-card',
    ].forEach((fragment) => expect(source).toContain(fragment));
    expect(source).not.toContain('indicator-summary__metrics');
    expect(source).not.toContain('indicator-summary__metric');
    expect(source).not.toContain('<strong>');
    expect(source).not.toContain('region-field-grid');
  });

  it('falls back to representative demo records without bypassing authorization failures', () => {
    const source = readSource('pages/region/indicators.vue');

    expect(source).toContain('createDemoIndicators');
    expect(source).toContain('createIndicatorSummary');
    expect(source).toContain('isAuthorizationError');
    expect(source).toContain('{ showError: false }');
    expect(source).toContain("errorMessage.value = error?.msg || '当前账号无权访问领导端'");
  });

  it('keeps the indicator demo data in a focused shared module', () => {
    const demoModule = path.join(root, 'region/shared/indicator-demo.js');

    expect(fs.existsSync(demoModule)).toBe(true);
  });

  it('derives stable summary counts from fresh demo records without mutating them', () => {
    const firstRecords = createDemoIndicators();
    const secondRecords = createDemoIndicators();

    expect(createIndicatorSummary(firstRecords)).toEqual({
      total: 10,
      available: 8,
      missing: 2,
      completionRate: 80,
    });
    expect(firstRecords).not.toBe(secondRecords);
    expect(firstRecords[0]).not.toBe(secondRecords[0]);
    expect(firstRecords).toHaveLength(10);
  });
});
