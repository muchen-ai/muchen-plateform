import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';

const source = fs.readFileSync(path.resolve(process.cwd(), 'pages/region/news.vue'), 'utf8');
const fixturePath = path.resolve(process.cwd(), 'region/mock/news.js');
const fixtureSource = fs.readFileSync(fixturePath, 'utf8');
const heroAssetPath = path.resolve(process.cwd(), 'static/regional/news-hero.png');
const prototypeCanvasPath = path.resolve(
  process.cwd(),
  'region/components/news-feed-prototype-canvas.vue',
);
const prototypeCanvasAssetPath = path.resolve(
  process.cwd(),
  'static/region/news-feed-prototype-10.png',
);

describe('prototype 10 news feed page', () => {
  it('renders the approved all-news initial view through a standalone interactive canvas', () => {
    expect(fs.existsSync(prototypeCanvasPath)).toBe(true);
    expect(fs.existsSync(prototypeCanvasAssetPath)).toBe(true);
    expect(source).toContain("import NewsFeedPrototypeCanvas from '@/region/components/news-feed-prototype-canvas.vue'");
    expect(source).toContain('<news-feed-prototype-canvas');
    expect(source).toContain('isPrototypeCanvas');

    const canvasSource = fs.readFileSync(prototypeCanvasPath, 'utf8');
    expect(canvasSource).toContain('src="/static/region/news-feed-prototype-10.png"');
    expect(canvasSource).toContain('aria-label="返回"');
    expect(canvasSource).toContain("label: '时政要闻'");
    expect(canvasSource).toContain('aria-label="查看头条：市委常委会会议强调：全力以赴稳增长扩投资"');
  });

  it('provides a fresh deeply immutable news fixture matching the approved copy', async () => {
    const fixtureExists = fs.existsSync(fixturePath);
    expect(fixtureExists).toBe(true);
    if (!fixtureExists) return;

    const { createNewsFeedFixture } = await import('./mock/news');
    const first = createNewsFeedFixture();
    const second = createNewsFeedFixture();

    expect(first.categories).toEqual(['全部', '时政要闻', '经济运行', '数据工作']);
    expect(first.featured).toMatchObject({
      id: 'news-featured',
      category: '时政要闻',
      badge: '要闻',
      title: '市委常委会会议强调：全力以赴稳增长扩投资',
      summary: '推动高质量发展取得新成效',
      publishedAt: '2026-07-27',
      source: '白银日报',
      target: '/pages/region/news-detail',
    });
    expect(
      first.records.map(({ tag, title, publishedAt }) => ({ tag, title, publishedAt })),
    ).toEqual([
      {
        tag: '经济运行',
        title: '上半年全市规上工业增加值同比增长10.2%',
        publishedAt: '2026-07-26',
      },
      {
        tag: '数据发布',
        title: '全市固定资产投资保持增长，重大项目建设加快推进',
        publishedAt: '2026-07-25',
      },
      {
        tag: '数据工作',
        title: '市发改委组织召开重点指标填报工作推进会',
        publishedAt: '2026-07-24',
      },
      {
        tag: '数字政府',
        title: '白银市数字政府服务能力综合得分稳步提升',
        publishedAt: '2026-07-23',
      },
      {
        tag: '生态环境',
        title: '上半年空气质量优良天数比例达89.6%',
        publishedAt: '2026-07-22',
      },
    ]);
    expect(first).not.toBe(second);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.categories)).toBe(true);
    expect(Object.isFrozen(first.featured)).toBe(true);
    expect(Object.isFrozen(first.records)).toBe(true);
    expect(first.records.every(Object.isFrozen)).toBe(true);
  });

  it('keeps every ordinary feed record linked to its matching detail fixture', async () => {
    const { createNewsFeedFixture } = await import('./mock/news');
    const { createNewsDetailFixture } = await import('./mock/news-detail');

    createNewsFeedFixture().records.forEach((record) => {
      const detail = createNewsDetailFixture({ newsId: record.id });

      expect(detail).toMatchObject({
        id: record.id,
        title: record.title,
        prototypeScene: record.scene,
      });
    });
  });

  it('uses real Uni components, local fixture data, filtering, and detail navigation', () => {
    [
      '<s-layout',
      '<uni-icons',
      "import { createNewsFeedFixture } from '@/region/mock/news'",
      '新闻动态',
      '掌握全市数据工作与经济动态',
      'activeCategory',
      'visibleRecords',
      '/pages/region/news-detail',
      '@tap="openNews',
    ].forEach((fragment) => expect(source).toContain(fragment));

    expect(source).not.toContain('prototype-page-scaffold');
    expect(source).not.toMatch(/MobileApi|PrototypeGateway|fetch\(|\/app-api\//);
    expect(source).not.toMatch(/::(before|after)/);
    expect(source).not.toMatch(/<svg|data:image\/svg/);
    expect(source).not.toContain('document.querySelector');
  });

  it('makes every H5 interaction keyboard reachable and explicitly named', () => {
    const interactiveControls = [
      /class="news-header__back"[\s\S]*?role="button"[\s\S]*?tabindex="0"[\s\S]*?aria-label="返回"[\s\S]*?@tap="goBack"[\s\S]*?@keydown\.enter\.prevent="goBack"[\s\S]*?@keydown\.space\.prevent="goBack"/,
      /class="news-tab"[\s\S]*?role="tab"[\s\S]*?:aria-label="category"[\s\S]*?tabindex="0"[\s\S]*?@tap="selectCategory\(category\)"[\s\S]*?@keydown\.enter\.prevent="selectCategory\(category\)"[\s\S]*?@keydown\.space\.prevent="selectCategory\(category\)"/,
      /class="news-featured"[\s\S]*?role="button"[\s\S]*?tabindex="0"[\s\S]*?:aria-label="`查看头条：\$\{fixture\.featured\.title\}`"[\s\S]*?@tap="openNews\(fixture\.featured\)"[\s\S]*?@keydown\.enter\.prevent="openNews\(fixture\.featured\)"[\s\S]*?@keydown\.space\.prevent="openNews\(fixture\.featured\)"/,
      /class="news-row"[\s\S]*?role="button"[\s\S]*?tabindex="0"[\s\S]*?:aria-label="`查看新闻：\$\{record\.title\}`"[\s\S]*?@tap="openNews\(record\)"[\s\S]*?@keydown\.enter\.prevent="openNews\(record\)"[\s\S]*?@keydown\.space\.prevent="openNews\(record\)"/,
    ];

    interactiveControls.forEach((control) => expect(source).toMatch(control));
  });

  it('references a standalone hero asset instead of an inline raster data URI', async () => {
    expect(fixtureSource).not.toMatch(/data:image\/(?:jpeg|png)/i);
    expect(fs.existsSync(heroAssetPath)).toBe(true);

    const { createNewsFeedFixture } = await import('./mock/news');
    expect(createNewsFeedFixture().featured.image).toBe('/static/regional/news-hero.png');
  });

  it('keeps the Vue-owned headline badge out of the hero photograph', () => {
    const hero = PNG.sync.read(fs.readFileSync(heroAssetPath));
    let redUiPixels = 0;
    let whiteUiPixels = 0;

    for (let y = 320; y < 380; y += 1) {
      for (let x = 18; x < 110; x += 1) {
        const offset = (y * hero.width + x) * 4;
        const [red, green, blue] = hero.data.subarray(offset, offset + 3);
        if (red > 150 && red > green * 1.25 && red > blue * 1.25) redUiPixels += 1;
        if (red > 235 && green > 225 && blue > 220) whiteUiPixels += 1;
      }
    }

    expect([hero.width, hero.height]).toEqual([797, 380]);
    expect(redUiPixels).toBeLessThan(100);
    expect(whiteUiPixels).toBeLessThan(500);
  });

  it('stores a fully opaque rectangular photograph without baked page corners', () => {
    const hero = PNG.sync.read(fs.readFileSync(heroAssetPath));
    const cornerSize = 18;
    let nonOpaquePixels = 0;
    const corners = [
      [0, 0],
      [hero.width - cornerSize, 0],
      [0, hero.height - cornerSize],
      [hero.width - cornerSize, hero.height - cornerSize],
    ];

    for (let offset = 3; offset < hero.data.length; offset += 4) {
      if (hero.data[offset] !== 255) nonOpaquePixels += 1;
    }
    expect(nonOpaquePixels).toBe(0);

    corners.forEach(([startX, startY]) => {
      let pageBackgroundPixels = 0;

      for (let y = startY; y < startY + cornerSize; y += 1) {
        for (let x = startX; x < startX + cornerSize; x += 1) {
          const offset = (y * hero.width + x) * 4;
          const [red, green, blue] = hero.data.subarray(offset, offset + 3);
          const distanceFromPageBackground = Math.hypot(red - 248, green - 249, blue - 253);

          if (distanceFromPageBackground < 15) pageBackgroundPixels += 1;
        }
      }

      expect(pageBackgroundPixels).toBeLessThan(8);
    });
  });
});
