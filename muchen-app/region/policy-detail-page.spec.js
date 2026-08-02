import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const appRoot = process.cwd();
const pagePath = path.resolve(appRoot, 'pages/region/policy-detail.vue');
const fixturePath = path.resolve(appRoot, 'region/mock/policy-detail.js');
const e2ePath = path.resolve(appRoot, 'e2e/visual/29-policy-detail.spec.ts');
const designQaPath = path.resolve(appRoot, 'design-qa/pages/29-policy-detail.md');
const pageSource = fs.readFileSync(pagePath, 'utf8');

describe('prototype 29 policy source detail', () => {
  it('creates fresh deeply frozen local fixtures with the approved policy content', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createPolicyDetailFixture } = await import('./mock/policy-detail');
    const first = createPolicyDetailFixture({
      prototypeScene: encodeURIComponent('policy-source'),
      policyId: encodeURIComponent('data-sharing-rules-2026'),
    });
    const second = createPolicyDetailFixture();

    expect(first).toMatchObject({
      prototypeScene: 'policy-source',
      policyId: 'data-sharing-rules-2026',
      title: '白银市政务数据共享管理办法（2026年修订）',
      issuer: '白银市人民政府办公室',
      status: '现行有效',
      version: '2026修订版',
      publishDate: '2026-06-20',
      effectiveDate: '2026-07-01',
      updatedAt: '2026-07-25',
      hitArticle: '第18条',
      relatedArticle: '第21条',
    });
    expect(first.metadata).toEqual([
      { label: '文件版本', value: '2026修订版' },
      { label: '发布日期', value: '2026-06-20' },
      { label: '执行日期', value: '2026-07-01' },
      { label: '知识库更新时间', value: '2026-07-25' },
    ]);
    expect(first).not.toBe(second);
    expect(first.metadata).not.toBe(second.metadata);
    [first, first.metadata, ...first.metadata].forEach((node) =>
      expect(Object.isFrozen(node)).toBe(true),
    );
    expect(() => {
      first.metadata[0].value = 'changed';
    }).toThrow(TypeError);
    expect(second.metadata[0].value).toBe('2026修订版');
  });

  it('accepts only own bounded strings and safely decodes route options', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createPolicyDetailFixture } = await import('./mock/policy-detail');
    const inherited = Object.create({
      prototypeScene: 'other-scene',
      policyId: 'other-policy',
    });
    const encoded = createPolicyDetailFixture({
      prototypeScene: 'policy%2Dsource',
      policyId: 'data%2Dsharing%2Drules%2D2026',
    });
    const malformed = createPolicyDetailFixture({
      prototypeScene: '%E0%A4%A',
      policyId: '%',
    });
    const oversized = createPolicyDetailFixture({
      prototypeScene: 'x'.repeat(129),
      policyId: 'x'.repeat(129),
    });
    const decodedOversized = createPolicyDetailFixture({
      prototypeScene: '%78'.repeat(129),
      policyId: 'data-sharing-rules-2026%00',
    });

    expect(encoded.prototypeScene).toBe('policy-source');
    expect(encoded.policyId).toBe('data-sharing-rules-2026');
    [inherited, malformed, oversized, decodedOversized].forEach((options) => {
      const fixture =
        options === inherited ? createPolicyDetailFixture(options) : options;
      expect(fixture.prototypeScene).toBe('policy-source');
      expect(fixture.policyId).toBe('data-sharing-rules-2026');
    });
    expect(fs.readFileSync(fixturePath, 'utf8')).toMatch(
      /Object\.hasOwn[\s\S]*try\s*{[\s\S]*decodeURIComponent/,
    );
  });

  it('renders with the approved component stack and local immutable route state', () => {
    [
      '<s-layout',
      '<uni-icons',
      'cicon-file-text-o',
      'cicon-file-o',
      '政策原文',
      '命中段落',
      '关联段落',
      'createPolicyDetailFixture',
      'onLoad',
      'fixture.value = createPolicyDetailFixture(options)',
      'data-key-action="header-back"',
      'data-key-action="return-answer"',
      '@tap="goBack"',
      '@keydown.enter.stop.prevent="goBack"',
      '@keydown.space.stop.prevent="goBack"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));

    expect(pageSource.split(/\r?\n/).length).toBeLessThanOrEqual(800);
    expect(pageSource).not.toContain('prototype-page-scaffold');
    expect(pageSource).not.toMatch(
      /MobileApi|PrototypeGateway|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(pageSource).not.toMatch(
      /<svg|<canvas|data:image\/|(?:references|screenshots?)\/|::(before|after)|[\u{1F300}-\u{1FAFF}]/iu,
    );
    expect(pageSource).not.toContain('@keyup.space');
  });

  it('uses the approved local visual canvas only for the default policy source scene', () => {
    const canvasPath = path.resolve(
      appRoot,
      'region/components/policy-detail-prototype-canvas.vue',
    );
    const imagePath = path.resolve(
      appRoot,
      'static/region/policy-detail-prototype-29.png',
    );

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<policy-detail-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
    expect(pageSource).toContain("options?.prototypeScene === 'policy-source'");
    expect(pageSource).toContain("!Object.hasOwn(options, 'policyId') || options.policyId === 'data-sharing-rules-2026'");

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'policy-detail-prototype-29.png',
      "emit('goBack')",
      'aria-label="返回"',
      'aria-label="返回回答"',
      '白银市政务数据共享管理办法（2026年修订）',
      '命中段落',
      '关联段落',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('defines a strict visual gate, exact request audit, and all keyboard paths', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    [
      "'29-policy-source-detail'",
      "'29-AI依据-政策原文详情.png'",
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      '/app-api/member/user/get-shadow',
      '/app-api/member/user/get/child',
      '/app-api/private?next=/app-api/member/user/get',
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      'const enterOrigin = new URL(page.url()).origin',
      'expect(new URL(page.url()).origin).toBe(enterOrigin)',
      'const spaceOrigin = new URL(page.url()).origin',
      'expect(new URL(page.url()).origin).toBe(spaceOrigin)',
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
  });

  it('documents fresh page-level QA evidence', () => {
    expect(fs.existsSync(designQaPath)).toBe(true);
    if (!fs.existsSync(designQaPath)) return;

    const designQaSource = fs.readFileSync(designQaPath, 'utf8');
    [
      '# 29 政策原文详情',
      'fresh visual',
      'exact gate `0`',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});
