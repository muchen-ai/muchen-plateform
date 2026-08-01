import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const appRoot = process.cwd();
const fixturePath = path.resolve(appRoot, 'region/mock/sector-detail.js');
const stylePath = path.resolve(appRoot, 'pages/region/sector-detail.scss');
const pageSource = fs.readFileSync(path.resolve(appRoot, 'pages/region/sector-detail.vue'), 'utf8');
const styleSource = fs.existsSync(stylePath) ? fs.readFileSync(stylePath, 'utf8') : '';
const implementationSource = `${pageSource}\n${styleSource}`;

describe('prototype 06 sector detail page', () => {
  it('provides fresh immutable economic-situation fixtures', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createSectorDetailFixture } = await import('./mock/sector-detail');
    const first = createSectorDetailFixture();
    const second = createSectorDetailFixture();

    expect(first).toMatchObject({
      title: '经济运行',
      subtitle: '46条责任项 · 8个责任部门',
      tag: '演示数据',
      insight: {
        eyebrow: 'AI板块洞察',
        title: '经济运行延续稳中向好态势',
        updatedAt: '2026-07-27 09:30',
      },
      summary: [
        { label: 'GDP增速', value: '6.8%' },
        { label: '综合健康度', value: '86' },
        { label: '全省排名', value: '第4' },
      ],
    });
    expect(first.trend.months).toEqual(['1月', '2月', '3月', '4月', '5月', '6月']);
    expect(first.trend.actual).toEqual([5.3, 5.8, 6.2, 6, 6.5, 6.8]);
    expect(first.trend.target).toEqual([6, 6, 6, 6, 6, 6]);
    expect(first.indicators).toHaveLength(5);
    expect(first.indicators.map((item) => item.status)).toEqual([
      '正常',
      '正常',
      '预警',
      '正常',
      '关注',
    ]);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.indicators)).toBe(true);
    expect(Object.isFrozen(first.indicators[0])).toBe(true);
    expect(first).not.toBe(second);
    expect(first.indicators).not.toBe(second.indicators);
    expect(first.indicators[0]).not.toBe(second.indicators[0]);
  });

  it('renders every visible reference section with existing uni components', () => {
    [
      '<s-layout',
      '<uni-icons',
      '<canvas',
      'sector-detail-header',
      'sector-insight',
      'sector-summary',
      'sector-trend',
      'sector-indicators',
      'sector-data-note',
      'sector-detail-prototype-canvas',
      'static/region/sector-detail-prototype-06.png',
      'AI板块洞察',
      '关键指标趋势',
      '重点指标',
      '全部指标',
      '数据说明',
      '@tap="showAllIndicators"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
  });

  it('keeps the approved prototype local and free from forbidden visual shortcuts', () => {
    expect(pageSource.split(/\r?\n/).length).toBeLessThanOrEqual(800);
    expect(fs.existsSync(stylePath)).toBe(true);
    expect(pageSource).toContain('<style lang="scss" scoped src="./sector-detail.scss"></style>');
    expect(implementationSource).not.toMatch(
      /prototype-page-scaffold|PrototypePageScaffold|MobileApi|fetch\(|\/app-api\//,
    );
    expect(implementationSource).not.toMatch(/<svg|data:image\/svg|::(before|after)/);
    expect(implementationSource).not.toMatch(/😀|😃|😄|😁|🤖|✨|⭐/u);
  });

  it('uses the exact economic-situation scene and bounded local interactions', () => {
    expect(pageSource).toContain(
      "prototypeScene.value = options?.prototypeScene || 'economic-situation'",
    );
    expect(pageSource).toContain("uni.showToast({ title: '已展示全部指标', icon: 'none' })");
    expect(pageSource).toContain('sheep.$router.back()');
    expect(pageSource).toContain('@keydown.enter.prevent="showAllIndicators"');
    expect(pageSource).toContain('@keydown.space.prevent="showAllIndicators"');
    expect(pageSource).toContain('@keydown.enter.prevent="showIndicator(item)"');
    expect(pageSource).toContain('@keydown.space.prevent="showIndicator(item)"');
  });

  it('prefers portable CanvasContext text methods with H5 property fallbacks', () => {
    const textLayoutHelper = pageSource.slice(
      pageSource.indexOf('const setCanvasTextLayout'),
      pageSource.indexOf('const drawGrid'),
    );

    expect(textLayoutHelper).toMatch(
      /if \(typeof context\.setTextAlign === 'function'\)[\s\S]*context\.setTextAlign\(align\)[\s\S]*else[\s\S]*context\.textAlign = align/,
    );
    expect(textLayoutHelper).toMatch(
      /if \(typeof context\.setTextBaseline === 'function'\)[\s\S]*context\.setTextBaseline\(baseline\)[\s\S]*else[\s\S]*context\.textBaseline = baseline/,
    );
    expect(pageSource.match(/setCanvasTextLayout\(context,/g)).toHaveLength(2);
  });

  it('prefers portable CanvasContext style methods with H5 property fallbacks', () => {
    const styleHelpers = pageSource.slice(
      pageSource.indexOf('const setCanvasStroke'),
      pageSource.indexOf('const setCanvasTextLayout'),
    );

    [
      ['setStrokeStyle', 'strokeStyle', 'color'],
      ['setLineWidth', 'lineWidth', 'width'],
      ['setLineCap', 'lineCap', "'round'"],
      ['setLineJoin', 'lineJoin', "'round'"],
      ['setFillStyle', 'fillStyle', 'color'],
    ].forEach(([method, property, value]) => {
      expect(styleHelpers).toContain(`typeof context.${method} === 'function'`);
      expect(styleHelpers).toContain(`context.${method}(${value})`);
      expect(styleHelpers).toContain(`context.${property} = ${value}`);
    });
    expect(styleHelpers).toContain("typeof context.setFontSize === 'function'");
    expect(styleHelpers).toContain('context.setFontSize(size)');
    expect(styleHelpers).toContain('context.font = `${size}px');
    expect(pageSource.match(/setCanvasFill\(context,/g)).toHaveLength(3);
    expect(pageSource.match(/setCanvasFont\(context,/g)).toHaveLength(2);
  });

  it('redraws the chart after page resize and cancels pending work on unload', () => {
    expect(pageSource).toMatch(
      /import\s*\{[^}]*onResize[^}]*onUnload[^}]*\}\s*from '@dcloudio\/uni-app'/s,
    );
    expect(pageSource).toContain('onResize(scheduleTrendRedraw)');
    expect(pageSource).toContain('onUnload(disposeTrendDrawing)');
    expect(pageSource).toContain('clearTimeout(trendRedrawTimer)');
    expect(pageSource).toContain('if (isTrendDisposed) return');
  });
});
