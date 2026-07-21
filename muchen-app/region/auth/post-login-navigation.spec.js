import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const helperPath = path.join(process.cwd(), 'region/auth/post-login-navigation.js');

describe('post-login page recovery', () => {
  it('provides one shared navigation helper instead of adding page listeners', async () => {
    expect(fs.existsSync(helperPath)).toBe(true);
    if (!fs.existsSync(helperPath)) return;

    const { buildCurrentPageUrl } = await import('./post-login-navigation.js');
    expect(
      buildCurrentPageUrl({
        route: 'pages/region/indicator-detail',
        options: { code: 'GDP/01', periodValue: '2026-06' },
      }),
    ).toBe('/pages/region/indicator-detail?code=GDP%2F01&periodValue=2026-06');
  });

  it('supports the cross-platform $page shape and falls back to overview', async () => {
    expect(fs.existsSync(helperPath)).toBe(true);
    if (!fs.existsSync(helperPath)) return;

    const { buildCurrentPageUrl } = await import('./post-login-navigation.js');
    expect(
      buildCurrentPageUrl({
        $page: { route: 'pages/region/alert-detail', options: { id: 'alert 1' } },
      }),
    ).toBe('/pages/region/alert-detail?id=alert%201');
    expect(buildCurrentPageUrl(null)).toBe('/pages/index/index');
  });

  it('relaunches the current page with its query after login', async () => {
    expect(fs.existsSync(helperPath)).toBe(true);
    if (!fs.existsSync(helperPath)) return;

    const { relaunchCurrentPageAfterLogin } = await import('./post-login-navigation.js');
    const relaunch = vi.fn();
    relaunchCurrentPageAfterLogin({
      pages: [
        { route: 'pages/index/index', options: {} },
        { route: 'pages/region/department-detail', options: { id: 'dept-1', periodValue: '2026-06' } },
      ],
      relaunch,
    });

    expect(relaunch).toHaveBeenCalledWith({
      url: '/pages/region/department-detail?id=dept-1&periodValue=2026-06',
    });
  });

  it('is called once from the existing account login success path', () => {
    const source = fs.readFileSync(
      path.join(process.cwd(), 'sheep/components/s-auth-modal/components/account-login.vue'),
      'utf8',
    );
    expect(source).toContain('relaunchCurrentPageAfterLogin');
    expect(source.match(/relaunchCurrentPageAfterLogin\(\)/g)).toHaveLength(1);
  });
});
