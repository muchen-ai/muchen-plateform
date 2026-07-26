import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  createAlertGroups,
  createDemoAlertDetail,
  createDemoAlerts,
  extractAlertRecords,
  normalizeAlertDetail,
  normalizeAlertRecord,
} from './alert-demo';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('alert demo fallback', () => {
  it('provides six identifiable prototype alerts across the reference risk levels', () => {
    const alerts = createDemoAlerts('2026-06');

    expect(alerts).toHaveLength(6);
    expect(alerts.every((alert) => alert.isDemo && alert.periodValue === '2026-06')).toBe(true);
    expect(alerts.map((alert) => alert.severity)).toEqual([
      'critical',
      'warning',
      'warning',
      'info',
      'warning',
      'critical',
    ]);
    expect(alerts[0]).toMatchObject({
      time: '09:36',
      title: '部分房地产项目去化周期延长',
      departmentName: '住建局',
      impactScope: '兰州市全域',
      duplicateIndicator: '商品房去化周期',
    });
  });

  it('extracts real API collections without mutating or replacing their records', () => {
    const records = Object.freeze([
      Object.freeze({ id: 'real-1', title: '真实预警', severity: 'warning' }),
    ]);

    expect(extractAlertRecords(records)).toEqual(records);
    expect(extractAlertRecords({ records })).toEqual(records);
    expect(extractAlertRecords({ list: records })).toEqual(records);
    expect(extractAlertRecords({ records: [] })).toEqual([]);
    expect(extractAlertRecords(null)).toEqual([]);
  });

  it('normalizes alternate API field names while preserving the original business payload', () => {
    const source = Object.freeze({
      alertId: 'real-2',
      alertTitle: '融资需求预警',
      riskLevel: 'MEDIUM',
      department: '金融局',
      content: '融资需求较上月下降。',
      indicatorName: '小微企业融资需求',
      warningTime: '2026-07-23 08:15:00',
    });

    expect(normalizeAlertRecord(source)).toMatchObject({
      id: 'real-2',
      title: '融资需求预警',
      severity: 'warning',
      departmentName: '金融局',
      description: '融资需求较上月下降。',
      duplicateIndicator: '小微企业融资需求',
      dateLabel: '今天',
      time: '08:15',
      alertId: 'real-2',
    });
    expect(source).not.toHaveProperty('id');
  });

  it('groups records by day without changing API order or input objects', () => {
    const records = Object.freeze([
      Object.freeze({ id: 'a', dateLabel: '今天', time: '09:36' }),
      Object.freeze({ id: 'b', dateLabel: '今天', time: '08:15' }),
      Object.freeze({ id: 'c', dateLabel: '昨天', time: '16:40' }),
    ]);

    expect(createAlertGroups(records)).toEqual([
      { label: '今天', records: [records[0], records[1]] },
      { label: '昨天', records: [records[2]] },
    ]);
  });

  it('provides the reference detail metrics, trend and disposal advice', () => {
    const detail = createDemoAlertDetail('demo-housing-risk', '2026-06');

    expect(detail).toMatchObject({
      isDemo: true,
      severity: 'critical',
      reportedAt: '2026-07-23 09:36',
      title: '部分房地产项目去化周期延长',
      departmentName: '住建局',
      indicatorName: '商品房去化周期（月）',
      metrics: [
        { label: '商品房去化周期（月）', value: '18.2' },
        { label: '较上月', value: '+2.4' },
        { label: '较去年同期', value: '+5.1' },
      ],
      trendValues: [12.4, 13.5, 15.2, 16, 17, 18.2],
    });
    expect(detail.description).toContain('近三月商品房去化周期持续上升');
    expect(detail.advice).toContain('重点项目');
  });

  it('keeps real detail values and accepts trend points returned as API objects', () => {
    const detail = normalizeAlertDetail(
      {
        id: 'real-detail',
        title: '真实预警详情',
        severity: 'info',
        indicatorName: '居民消费信心指数',
        currentValue: 98.5,
        monthOnMonth: -1.2,
        yearOnYear: 2.1,
        trend: [{ value: 96 }, { value: 97.2 }, { value: 98.5 }],
        disposalSuggestion: '持续跟踪消费市场。',
      },
      '2026-06',
    );

    expect(detail).toMatchObject({
      id: 'real-detail',
      title: '真实预警详情',
      isDemo: false,
      periodValue: '2026-06',
      metrics: [
        { label: '居民消费信心指数', value: '98.5', tone: 'primary' },
        { label: '较上月', value: '-1.2', tone: 'neutral' },
        { label: '较去年同期', value: '+2.1', tone: 'neutral' },
      ],
      trendValues: [96, 97.2, 98.5],
      advice: '持续跟踪消费市场。',
    });
  });

  it('does not imply a dangerous direction when real comparison values are absent', () => {
    const detail = normalizeAlertDetail({
      id: 'real-without-comparison',
      title: '真实预警',
      currentValue: 18.2,
    });

    expect(detail.metrics.slice(1)).toEqual([
      { label: '较上月', value: '--', tone: 'neutral' },
      { label: '较去年同期', value: '--', tone: 'neutral' },
    ]);
  });
});

describe('alert prototype page contract', () => {
  it('renders labeled demo records when the authenticated API returns an empty collection', () => {
    const source = readSource('pages/region/alerts.vue');

    [
      '<s-layout',
      '<su-tabs',
      '<uni-card',
      '<uni-icons',
      '<s-empty',
      'alert-timeline',
      'alert-group__label',
      'alert-record__time',
      '关联指标：',
      '演示数据',
      'createDemoAlerts',
      ':period-value="regionStore.periodValue"',
      '@period-change="changePeriod"',
      '@notice="showNoticeHint"',
      'v-else-if="!visibleRecords.length"',
      'isAuthorizationError',
      "records.value = []",
    ].forEach((fragment) => expect(source).toContain(fragment));
    expect(source).toContain("useDemoData('本期暂无真实预警，当前展示演示数据')");
  });

  it('renders the reference summary, metric strip, trend and disposal advice', () => {
    const source = readSource('pages/region/alert-detail.vue');

    [
      '<s-layout',
      '<uni-card',
      '<uni-icons',
      '<s-empty',
      'alert-summary',
      'alert-metrics',
      'trend-chart',
      '建议处置',
      '演示数据',
      'createDemoAlertDetail',
      'isAuthorizationError',
      'errorMessage',
    ].forEach((fragment) => expect(source).toContain(fragment));
    expect(source).toContain('关联指标');
    expect(source).toContain("errorMessage.value = '该预警暂无可展示详情'");
    expect(source).not.toContain("useDemoDetail('该预警暂无真实详情");
  });
});
