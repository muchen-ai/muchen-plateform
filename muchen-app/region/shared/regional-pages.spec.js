import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const mainPages = [
  'pages/index/index.vue',
  'pages/region/indicators.vue',
  'pages/region/alerts.vue',
  'pages/region/departments.vue',
  'pages/index/user.vue',
];

const detailPages = [
  'pages/region/indicator-detail.vue',
  'pages/region/alert-detail.vue',
  'pages/region/department-detail.vue',
  'pages/region/brief.vue',
];

const fixtureBackedPages = [
  'pages/index/index.vue',
  'pages/region/indicators.vue',
  'pages/region/alerts.vue',
  'pages/index/user.vue',
  'pages/region/indicator-detail.vue',
  'pages/region/alert-detail.vue',
  'pages/region/department-detail.vue',
];

const businessRequestPattern =
  /MobileApi|PrototypeGateway|@\/sheep\/api\/region|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|EventSource|sendBeacon|axios|\/app-api\//i;

describe('regional leadership pages', () => {
  it.each([...mainPages, ...detailPages])(
    '%s stays on the shared project layout without a second UI prefix',
    (file) => {
      const source = readSource(file);

      expect(source).toContain('<s-layout');
      expect(source).not.toMatch(/<u-[a-z]/);
      expect(source).not.toMatch(/Langflow|MCP|Text2SQL/);
    },
  );

  it.each(fixtureBackedPages)('%s is fixture-backed and performs no business request', (file) => {
    const source = readSource(file);

    expect(source).toContain("from '@/region/mock/");
    expect(source).not.toMatch(businessRequestPattern);
  });

  it('does not reintroduce removed pages, local token storage or a second UI component prefix', () => {
    const pageSources = [...mainPages, ...detailPages].map(readSource).join('\n');

    expect(fs.existsSync(path.join(root, 'pages/region/login.vue'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'pages/region/profile.vue'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'pages/region/assistant.vue'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'region/components/RegionalTabbar.vue'))).toBe(false);
    expect(pageSources).not.toMatch(/regional-token|region-token|<u-[a-z]/);
    expect(pageSources).not.toMatch(/localStorage|setStorageSync\(['"]regional/);
  });
});
