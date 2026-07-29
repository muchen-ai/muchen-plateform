import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('brief presentation fallback', () => {
  it('provides a complete immutable demo brief and preserves successful API values', async () => {
    const helperPath = path.join(root, 'region/shared/brief-demo.js');
    expect(fs.existsSync(helperPath)).toBe(true);

    const { createBriefPresentation, createDemoBrief, hasBriefContent, isAuthorizationResponse } =
      await import('./brief-demo.js');
    const demo = createDemoBrief('2026-06');

    expect(demo).toMatchObject({
      isDemo: true,
      available: true,
      title: '兰州市经济运行简报',
      periodLabel: '2026年6月',
    });
    expect(demo.metrics).toHaveLength(3);
    expect(demo.metrics.map((item) => item.label)).toEqual([
      '工业增加值',
      '固定资产投资',
      '社会消费品零售总额',
    ]);
    expect(demo.trendSeries.map((item) => item.name)).toEqual(['2024年', '2025年', '2026年']);
    expect(demo.trendSeries.every((item) => item.points.length === 6)).toBe(true);
    expect(demo.sourceLabel).toContain('市统计局');
    expect(Object.isFrozen(demo)).toBe(false);
    expect(typeof isAuthorizationResponse).toBe('function');
    expect(isAuthorizationResponse({ code: 401 })).toBe(true);
    expect(isAuthorizationResponse({ statusCode: 403 })).toBe(true);
    expect(isAuthorizationResponse({ code: 500 })).toBe(false);

    const response = Object.freeze({
      available: true,
      summary: '真实接口汇总段落',
      sections: Object.freeze([
        Object.freeze({
          title: '主要指标',
          items: Object.freeze([
            Object.freeze({
              code: 'real-gdp',
              label: '真实地区生产总值',
              value: '1296.5',
              unit: '亿元',
              yearOnYear: 6.8,
            }),
          ]),
        }),
      ]),
    });
    const real = createBriefPresentation(response, '2026-06');

    expect(hasBriefContent(response)).toBe(true);
    expect(hasBriefContent({ available: true, sections: [] })).toBe(false);
    expect(createBriefPresentation({ available: false }, '2026-06')).toMatchObject({
      isDemo: true,
      periodValue: '2026-06',
    });
    expect(real).toMatchObject({
      isDemo: false,
      summary: '真实接口汇总段落',
      metrics: [
        expect.objectContaining({
          label: '真实地区生产总值',
          value: '1296.5',
          unit: '亿元',
        }),
      ],
    });
    expect(response.sections[0].items).toHaveLength(1);
  });

  it('matches the reference hierarchy on the brief and profile pages', () => {
    const brief = readSource('pages/region/brief.vue');
    const profile = readSource('pages/index/user.vue');

    [
      'brief-header',
      'brief-overview',
      'brief-metric-grid',
      'brief-trend',
      'brief-source',
      'class="brief-header region-data-card"',
      'show-brand',
      '#right',
      '导出',
      '分享',
      '<overview-trend-chart',
      '<uni-card',
      '<uni-list',
      '<uni-icons',
      '<s-empty',
      'createBriefPresentation',
      'createDemoBrief',
      'isAuthorizationError',
      'isAuthorizationResponse',
      '演示数据',
    ].forEach((fragment) => expect(brief, `brief should contain ${fragment}`).toContain(fragment));
    expect(brief).not.toContain('class="region-detail-hero brief-header"');

    [
      'profile-hero',
      'profile-identity',
      'profile-stat-grid',
      'urgent-task',
      '常用服务',
      '消息中心',
      '我的填报',
      '我的收藏',
      '知识库',
      '数据权限',
      '反馈与帮助',
      '设置',
      '<uni-icons',
      '/pages/region/indicators',
      '/pages/region/reporting-tasks',
      '/pages/region/reporting-form',
    ].forEach((fragment) =>
      expect(profile, `profile should contain ${fragment}`).toContain(fragment),
    );

    expect(profile).not.toMatch(/(?:保存|提交|发布|订阅|设置)成功/);
  });
});
