import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { getDepartmentIcon, REGIONAL_SERVICE_ICONS } from './department-icons';

const root = process.cwd();

describe('regional department icons', () => {
  it('assigns recognisable icons to different department domains', () => {
    const icons = [
      getDepartmentIcon('区卫生健康委员会'),
      getDepartmentIcon('区教育局'),
      getDepartmentIcon('区水利局'),
      getDepartmentIcon('区财政局'),
      getDepartmentIcon('区交通运输局'),
      getDepartmentIcon('区住房和城乡建设局'),
    ];

    expect(new Set(icons).size).toBe(icons.length);
    expect(icons).not.toContain('/static/logo.png');
  });

  it('uses a deterministic varied fallback for unclassified departments', () => {
    const first = getDepartmentIcon('甲部门');
    const second = getDepartmentIcon('乙部门');

    expect(getDepartmentIcon('甲部门')).toBe(first);
    expect(first).not.toBe(second);
    expect(first).not.toBe('/static/logo.png');
  });

  it('only returns bundled assets that exist in the app', () => {
    const iconUrls = [
      getDepartmentIcon('统计局'),
      getDepartmentIcon('发改委'),
      getDepartmentIcon('招商局'),
      getDepartmentIcon('未知单位'),
      ...Object.values(REGIONAL_SERVICE_ICONS),
    ];

    iconUrls.forEach((iconUrl) => {
      expect(iconUrl).toMatch(/^\/static\/regional\/icons\/.+\.svg$/);
      expect(fs.existsSync(path.join(root, iconUrl.slice(1))), iconUrl).toBe(true);
    });
  });
});
