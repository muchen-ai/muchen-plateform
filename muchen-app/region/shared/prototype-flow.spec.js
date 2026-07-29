import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  PROTOTYPE_CITY,
  PROTOTYPE_NOW,
  PROTOTYPE_PERIOD,
  PrototypeGateway,
  createHomeFixture,
} from '@/region/mock';

const appRoot = process.cwd();
const readSource = (file) => fs.readFileSync(path.resolve(appRoot, file), 'utf8');

describe('prototype data gateway contract', () => {
  it('freezes the city, period and demonstration time', () => {
    expect(PROTOTYPE_CITY).toBe('兰州市');
    expect(PROTOTYPE_PERIOD).toBe('2026年6月');
    expect(PROTOTYPE_NOW).toBe('2026-07-22 09:36');
    expect(createHomeFixture()).toMatchObject({
      city: '兰州市',
      period: '2026年6月',
    });
  });

  it('provides only the actions required by the approved prototype flows', () => {
    expect(Object.keys(PrototypeGateway).sort()).toEqual(
      [
        'getAiConversation',
        'getAlerts',
        'getDepartment',
        'getHome',
        'getIndicator',
        'getMessages',
        'getNews',
        'getReportingProgress',
        'getReportingTasks',
        'getSector',
        'recognizeDemoImage',
        'saveReportDraft',
        'searchData',
        'sendReminder',
        'submitAlertReceipt',
        'submitReport',
      ].sort(),
    );
    expect(Object.isFrozen(PrototypeGateway)).toBe(true);
  });

  it('enables mock mode through the existing user and region stores', () => {
    const env = readSource('.env');
    const userStore = readSource('sheep/store/user.js');
    const regionStore = readSource('sheep/store/region.js');

    expect(env).toContain('MUCHEN_REGION_DATA_MODE=mock');
    expect(userStore).toContain('createDemoSession');
    expect(userStore).toContain('applyPrototypeDemoSession');
    expect(regionStore).toContain('reporting');
    expect(regionStore).toContain('alerts');
    expect(regionStore).toContain('ocr');
    expect(regionStore).toContain('ai');
  });
});
