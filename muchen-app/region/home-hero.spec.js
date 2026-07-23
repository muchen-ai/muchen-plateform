import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('regional home hero', () => {
  it('renders the selected decision-workbench hierarchy in the reference order', () => {
    const source = readSource('pages/index/index.vue');

    expect(source).toContain('class="home-hero"');
    expect(source).toContain('class="hero-toolbar"');
    expect(source).toContain('class="hero-assistant-panel"');
    expect(source).toContain('class="overview-content"');
    expect(source).toContain('src="/static/regional/home-hero-city-background.png"');
    expect(source).toContain('src="/static/regional/home-hero-assistant.png"');
    expect(source).toContain('src="/static/regional/home-hero-wave.png"');
    expect(source).toContain('picker mode="date" fields="month"');
    expect(source).toContain('@tap="showAssistantNotice"');
    expect(source).toContain('智能研判助手');
    expect(source).toContain('今日研判');
    expect(source).toContain('经济运行脉搏');
    expect(source).toContain('风险动态');
    expect(source).toContain('部门专题');
    expect(source).toContain('更多专题');
    expect(source).toContain('数据报送状态');
    expect(source).toContain('<s-menu-grid');
    expect(source).toContain('<overview-trend-chart');
    expect(source).toContain("variant: 'topic-card'");

    const sectionOrder = ['今日研判', '经济运行脉搏', '风险动态', '部门专题', '数据报送状态'].map(
      (label) => source.indexOf(label),
    );
    expect(sectionOrder.every((position) => position >= 0)).toBe(true);
    expect(sectionOrder).toEqual([...sectionOrder].sort((left, right) => left - right));
  });

  it('uses a native H5 canvas adapter so the customer preview does not render a blank chart', () => {
    const source = readSource('region/components/overview-trend-chart.vue');

    expect(source).toContain('createH5CanvasContext');
    expect(source).toContain("querySelector?.('canvas')");
    expect(source).toContain('context.draw?.()');
  });

  it('keeps AI messaging honest while presenting the assistant entry', () => {
    const source = readSource('pages/index/index.vue');

    expect(source).toContain('智能研判助手');
    expect(source).toContain('查指标 · 看趋势 · 找风险');
    expect(source).toContain('开始问数');
    expect(source).toContain('data-assistant-state="问数能力准备中"');
    expect(source).toContain('能力准备中，敬请期待');
    expect(source).not.toMatch(/Langflow|MCP|Text2SQL/);
  });

  it('uses real overview data first and a complete prototype fallback for successful empty data', () => {
    const source = readSource('pages/index/index.vue');

    expect(source).toContain('overviewHighlights.alerts');
    expect(source).toContain('overviewHighlights.topics');
    expect(source).toContain('overviewHighlights.insight');
    expect(source).toContain('createOverviewHighlights');
    expect(source).not.toContain('v-else-if="dataState.kind === \'empty\'"');
    expect(source).toContain('overviewTrendSeries');
    expect(source).toContain('MobileApi.getIndicator');
    expect(source).toContain('hasOverviewContent');
    expect(source).toContain('createDemoOverview');
    expect(source).toContain('createDemoTrendSeries');
    expect(source.match(/overview\.value = createDemoOverview/g)).toHaveLength(2);
  });

  it('layers the city, assistant, and foreground wave like the reference hero', () => {
    const source = `${readSource('pages/index/index.vue')}\n${readSource(
      'region/shared/home.scss',
    )}`;

    expect(source).toContain('height: 400rpx;');
    expect(source).toContain('height: 72rpx;');
    expect(source).toContain('padding: 8rpx 20rpx 0;');
    expect(source).toContain('/static/regional/home-hero-city-background.png');
    expect(source).toContain('/static/regional/home-hero-assistant.png');
    expect(source).toContain('/static/regional/home-hero-wave.png');
    expect(source).toContain('class="hero-assistant-figure"');
    expect(source).toContain('class="hero-wave"');
    expect(source).not.toContain('/static/regional/home-hero-city-assistant.png');
    expect(source).not.toContain('border-radius: 0 0 50% 50%');
    expect(source).toContain('class="reporting-strip"');
    expect(source).toContain('class="topic-grid"');
    expect(source).toContain('class="risk-row"');
  });
});
