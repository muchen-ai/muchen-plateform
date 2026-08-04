import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const pagePath = path.resolve(process.cwd(), 'pages/region/alert-detail.vue');
const fixturePath = path.resolve(process.cwd(), 'region/mock/alert-detail.js');
const pageSource = fs.readFileSync(pagePath, 'utf8');

describe('prototype 21 alert detail', () => {
  it('provides a fresh deeply immutable alert-detail fixture from local demo data', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createAlertDetailFixture } = await import('./mock/alert-detail');
    const first = createAlertDetailFixture({
      id: 'fixed-asset-investment',
      periodValue: '2026-06',
    });
    const second = createAlertDetailFixture({
      id: 'fixed-asset-investment',
      periodValue: '2026-06',
    });

    expect(first).toMatchObject({
      title: '预警详情',
      indicatorName: '固定资产投资增长率',
      periodLabel: '2026年6月',
      currentValue: '3.6',
      currentUnit: '%',
      targetValue: '6.0%',
      historyPercentile: '18%',
      impactLevel: '高',
      confidence: '91%',
      responsibleDepartment: '市发展改革委',
    });
    expect(first.trend.values).toEqual([8.6, 7.8, 6.7, 5.8, 4.7, 3.6]);
    expect(first.causes.map(({ label }) => label)).toEqual([
      '项目转化偏慢',
      '基数效应',
      '资金到位偏慢',
    ]);
    expect(first.actions).toHaveLength(3);
    expect(first).not.toBe(second);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.trend)).toBe(true);
    expect(Object.isFrozen(first.causes)).toBe(true);
    expect(first.causes.every(Object.isFrozen)).toBe(true);
    expect(Object.isFrozen(first.actions)).toBe(true);
    expect(first.actions.every(Object.isFrozen)).toBe(true);
  });

  it('normalizes route options from own bounded strings only', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createAlertDetailFixture } = await import('./mock/alert-detail');
    const inherited = Object.create({ id: 'prototype-pollution', periodValue: '1999-01' });
    const fallback = createAlertDetailFixture(inherited);
    const oversized = createAlertDetailFixture({
      id: 'x'.repeat(2050),
      periodValue: '2026-06',
    });

    expect(fallback.id).toBe('fixed-asset-investment');
    expect(fallback.periodValue).toBe('2026-06');
    expect(oversized.id).toBe('fixed-asset-investment');
  });

  it('safely decodes bounded route strings and falls back on malformed or oversized values', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createAlertDetailFixture } = await import('./mock/alert-detail');
    const encoded = createAlertDetailFixture({
      id: 'fixed%2Dasset%2Dinvestment',
      periodValue: '2026%2D06',
    });
    const malformed = createAlertDetailFixture({
      id: '%E0%A4%A',
      periodValue: '%',
    });
    const decodedOversized = createAlertDetailFixture({
      id: `${'%78'.repeat(2048)}%78`,
      periodValue: '2026%2D06',
    });
    const unsupportedPeriod = createAlertDetailFixture({
      id: 'fixed-asset-investment',
      periodValue: '2026-07',
    });

    expect(fs.readFileSync(fixturePath, 'utf8')).toMatch(/try\s*{[\s\S]*decodeURIComponent/);
    expect(encoded.id).toBe('fixed-asset-investment');
    expect(encoded.periodValue).toBe('2026-06');
    expect(encoded.periodLabel).toBe('2026年6月');
    expect(malformed.id).toBe('fixed-asset-investment');
    expect(malformed.periodValue).toBe('2026-06');
    expect(malformed.periodLabel).toBe('2026年6月');
    expect(decodedOversized.id).toBe('fixed-asset-investment');
    expect(unsupportedPeriod.periodValue).toBe('2026-06');
    expect(unsupportedPeriod.periodLabel).toBe('2026年6月');
  });

  it('uses the project component stack and local fixture without backend access', () => {
    [
      '<s-layout',
      '<uni-icons',
      "createAlertDetailFixture",
      'loadAlertDetailFixture',
      '预警详情',
      'AI原因研判',
      'analysis-card__robot-face',
      '建议行动',
      '转交责任部门',
      '继续问 AI',
      '@tap="goBack"',
      '@keydown.enter.stop.prevent="goBack"',
      '@tap="transferAlert"',
      '@keydown.space.stop.prevent="askAssistant"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));

    expect(pageSource).not.toContain('prototype-page-scaffold');
    expect(pageSource).not.toContain('cicon-event-list');
    expect(pageSource).not.toContain('cicon-android');
    expect(pageSource).not.toContain('@keyup.space.stop.prevent="goBack"');
    expect(pageSource).not.toMatch(/PrototypeGateway|fetch\(|\/app-api\//);
    expect(pageSource).not.toMatch(/::(before|after)/);
    expect(pageSource).not.toMatch(/<svg|data:image\/(?:svg|png|jpeg|webp)/);
  });

  it('uses the approved full-page prototype canvas only when requested', () => {
    const canvasPath = path.resolve(
      process.cwd(),
      'region/components/alert-detail-prototype-canvas.vue',
    );
    const imagePath = path.resolve(process.cwd(), 'static/region/alert-detail-prototype-21.png');

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<alert-detail-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
    expect(pageSource).toContain("options?.prototypeVisual === '1'");

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'alert-detail-prototype-21.png',
      'aria-label="返回"',
      'aria-label="转交责任部门"',
      'aria-label="继续问 AI"',
      "emit('back')",
      "emit('transfer')",
      "emit('askAssistant')",
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });
});
