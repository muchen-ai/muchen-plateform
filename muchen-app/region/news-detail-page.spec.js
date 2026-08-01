import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const pagePath = path.resolve(process.cwd(), 'pages/region/news-detail.vue');
const fixturePath = path.resolve(process.cwd(), 'region/mock/news-detail.js');
const visualSpecPath = path.resolve(process.cwd(), 'e2e/visual/11-news-detail.spec.ts');
const pageSource = fs.readFileSync(pagePath, 'utf8');
const visualSpecSource = fs.readFileSync(visualSpecPath, 'utf8');
const prototypeCanvasPath = path.resolve(
  process.cwd(),
  'region/components/news-detail-prototype-canvas.vue',
);
const prototypeCanvasAssetPath = path.resolve(
  process.cwd(),
  'static/region/news-detail-prototype-11.png',
);

describe('prototype 11 news detail page', () => {
  it('renders the approved headline article through a standalone accessible canvas', () => {
    expect(fs.existsSync(prototypeCanvasPath)).toBe(true);
    expect(fs.existsSync(prototypeCanvasAssetPath)).toBe(true);
    expect(pageSource).toContain(
      "import NewsDetailPrototypeCanvas from '@/region/components/news-detail-prototype-canvas.vue'",
    );
    expect(pageSource).toContain('<news-detail-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');

    const canvasSource = fs.readFileSync(prototypeCanvasPath, 'utf8');
    expect(canvasSource).toContain('src="/static/region/news-detail-prototype-11.png"');
    expect(canvasSource).toContain('aria-label="返回"');
    expect(canvasSource).toContain('aria-label="资讯详情"');
  });

  it('provides a fresh deeply immutable article matching the approved copy', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createNewsDetailFixture } = await import('./mock/news-detail');
    const first = createNewsDetailFixture();
    const second = createNewsDetailFixture();

    expect(first).not.toBe(second);
    expect(first).toMatchObject({
      category: '时政要闻',
      title: '市委常委会会议强调：全力以赴稳增长扩投资，推动经济高质量发展',
      source: '白银日报',
      publishedAt: '2026-07-27 09:00',
      sectionTitle: '重点任务',
      highlight: '坚持用数据说话、用数据决策、用数据管理、用数据创新。',
      closing: '会议还研究了生态环境、民生保障和安全生产等工作。',
      disclaimer: '本文为原型演示内容，新闻结构与视觉用于产品设计展示。',
    });
    expect(first.paragraphs).toEqual([
      '7月27日，市委常委会召开会议，分析上半年全市经济运行情况，研究部署下半年重点工作。会议强调，要坚定信心、攻坚克难，奋力完成全年经济社会发展目标任务。',
      '会议指出，上半年全市工业投资、重大项目和招商引资保持较快增长，经济运行呈现稳中向好的态势。要抓住政策机遇，强化要素保障，加快项目建设进度。',
    ]);
    expect(first.tasks).toEqual([
      '持续抓好重点工业项目扩能和技术改造。',
      '强化固定资产投资运行调度，推动形成更多实物工作量。',
      '提升数据归集质量，以高质量数据支撑精准决策。',
    ]);
    expect(first.image).toBe('/static/regional/news-detail-hero.webp');
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.titleLines)).toBe(true);
    expect(Object.isFrozen(first.paragraphs)).toBe(true);
    expect(Object.isFrozen(first.tasks)).toBe(true);
  });

  it.each([
    {
      newsId: 'news-industrial-growth',
      category: '经济运行',
      title: '上半年全市规上工业增加值同比增长10.2%',
      source: '白银市统计局',
      publishedAt: '2026-07-26 09:00',
      contentNeedle: '规模以上工业',
    },
    {
      newsId: 'news-fixed-investment',
      category: '数据发布',
      title: '全市固定资产投资保持增长，重大项目建设加快推进',
      source: '白银市发展改革委',
      publishedAt: '2026-07-25 09:00',
      contentNeedle: '固定资产投资',
    },
    {
      newsId: 'news-indicator-reporting',
      category: '数据工作',
      title: '市发改委组织召开重点指标填报工作推进会',
      source: '白银市发展改革委',
      publishedAt: '2026-07-24 09:00',
      contentNeedle: '数据报送',
    },
    {
      newsId: 'news-digital-government',
      category: '数字政府',
      title: '白银市数字政府服务能力综合得分稳步提升',
      source: '白银市大数据管理局',
      publishedAt: '2026-07-23 09:00',
      contentNeedle: '政务服务事项',
    },
    {
      newsId: 'news-air-quality',
      category: '生态环境',
      title: '上半年空气质量优良天数比例达89.6%',
      source: '白银市生态环境局',
      publishedAt: '2026-07-22 09:00',
      contentNeedle: '空气质量优良天数',
    },
  ])('selects $newsId without reusing the featured article', async (expected) => {
    const { createNewsDetailFixture } = await import('./mock/news-detail');
    const selected = createNewsDetailFixture({
      newsId: expected.newsId,
      prototypeScene: 'economic-news',
    });

    expect(selected).toMatchObject({
      id: expected.newsId,
      prototypeScene: 'economic-news',
      category: expected.category,
      title: expected.title,
      source: expected.source,
      publishedAt: expected.publishedAt,
    });
    expect(selected.title).not.toContain('市委常委会会议强调');
    expect(selected.paragraphs.join('')).toContain(expected.contentNeedle);
    expect(Object.isFrozen(selected)).toBe(true);
    expect(Object.isFrozen(selected.paragraphs)).toBe(true);
  });

  it.each(['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'unknown-news'])(
    'safely falls back for inherited or unknown news id %s',
    async (newsId) => {
      const { createNewsDetailFixture } = await import('./mock/news-detail');

      expect(() => createNewsDetailFixture({ newsId })).not.toThrow();
      expect(createNewsDetailFixture({ newsId })).toMatchObject({
        id: 'news-featured',
        title: '市委常委会会议强调：全力以赴稳增长扩投资，推动经济高质量发展',
      });
    },
  );

  it('ignores inherited route options', async () => {
    const { createNewsDetailFixture } = await import('./mock/news-detail');
    const inheritedOptions = Object.create({
      newsId: 'news-air-quality',
      prototypeScene: 'inherited-scene',
    });

    expect(createNewsDetailFixture(inheritedOptions)).toMatchObject({
      id: 'news-featured',
      prototypeScene: 'political-headline',
    });
  });

  it('forwards the raw page options without promoting inherited route values', () => {
    expect(pageSource).toMatch(
      /onLoad\(\(options = \{\}\) => \{\s*article\.value = createNewsDetailFixture\(options\);[\s\S]*?\}\);/,
    );
    expect(pageSource).not.toMatch(/(?:newsId|prototypeScene):\s*options\./);
  });

  it('uses the real app shell, Uni icons, local fixture data, and a working back action', () => {
    [
      '<s-layout',
      '<uni-icons',
      '资讯详情',
      "import { createNewsDetailFixture } from '@/region/mock/news-detail'",
      'article.image',
      'article.paragraphs',
      'article.tasks',
      '@tap="goBack"',
      'role="button"',
      'tabindex="0"',
      '@keydown.enter.prevent="goBack"',
      '@keydown.space.prevent="goBack"',
      ':focus-visible',
      'sheep.$router.back()',
      'onLoad',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
  });

  it('locks the headline visual regression gate to an exact image match', () => {
    expect(visualSpecSource).toContain('maxDiffPixelRatio: 0');
    expect(visualSpecSource).toContain('expect(result.diffPixelRatio).toBe(0)');
  });

  it('does not use placeholder scaffolds, remote business data, or forbidden visual shortcuts', () => {
    expect(pageSource).not.toMatch(
      /prototype-page-scaffold|PrototypePageScaffold|MobileApi|PrototypeGateway|fetch\(|\/app-api\//,
    );
    expect(pageSource).not.toMatch(/<svg|data:image\/|::(before|after)|[\u{1F300}-\u{1FAFF}]/u);
    expect(pageSource).not.toContain('@/e2e/visual/references');
    expect(pageSource).not.toContain('document.querySelector');
  });
});
