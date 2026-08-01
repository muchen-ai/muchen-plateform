import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fixturePath = path.resolve(process.cwd(), 'region/mock/report-reminder.js');
const pagePath = path.resolve(process.cwd(), 'pages/region/report-reminder.vue');
const pageSource = fs.readFileSync(pagePath, 'utf8');
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/16-report-reminder.spec.ts');
const e2eSource = fs.readFileSync(e2ePath, 'utf8');
const validationE2ePath = path.resolve(
  process.cwd(),
  'e2e/visual/17-report-reminder-validation.spec.ts',
);

describe('prototype 16 report reminder confirmation', () => {
  it('provides an isolated deeply frozen reminder fixture', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createReportReminderFixture } = await import('./mock/report-reminder');
    const first = createReportReminderFixture();
    const second = createReportReminderFixture();

    expect(first.departments).toEqual([
      {
        id: 'housing',
        name: '市住房城乡建设局',
        detail: '2项逾期 · 3项待填',
        ownerCount: 2,
      },
      {
        id: 'agriculture',
        name: '市农业农村局',
        detail: '1项逾期 · 7项待填',
        ownerCount: 2,
      },
      {
        id: 'environment',
        name: '市生态环境局',
        detail: '3项待填',
        ownerCount: 1,
      },
    ]);
    expect(first.channels).toEqual([
      {
        id: 'in-app',
        name: '站内消息',
        description: '即时送达',
        icon: 'email',
      },
      {
        id: 'sms',
        name: '短信通知',
        description: '发送至责任人',
        icon: 'chatbubble',
      },
    ]);
    expect(first.selectedDepartmentIds).toEqual(['housing', 'agriculture']);
    expect(first.selectedChannelIds).toEqual(['in-app', 'sms']);
    expect(first.showChannelError).toBe(false);
    expect(first.preview).toEqual({
      message:
        '【区域智数看】您负责的2026年7月重点指标填报任务尚未完成，其中3项已逾期。请于2026年7月31日18:00前完成填报与核验。',
      selectedDepartmentCount: 2,
      selectedOwnerCount: 4,
    });

    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.departments)).toBe(true);
    expect(Object.isFrozen(first.channels)).toBe(true);
    expect(Object.isFrozen(first.selectedDepartmentIds)).toBe(true);
    expect(Object.isFrozen(first.selectedChannelIds)).toBe(true);
    expect(Object.isFrozen(first.preview)).toBe(true);
    first.departments.forEach((department) => expect(Object.isFrozen(department)).toBe(true));
    first.channels.forEach((channel) => expect(Object.isFrozen(channel)).toBe(true));

    expect(first).not.toBe(second);
    expect(first.departments).not.toBe(second.departments);
    expect(first.channels).not.toBe(second.channels);
    expect(first.preview).not.toBe(second.preview);
    expect(() => {
      first.departments[0].name = '被篡改部门';
    }).toThrow(TypeError);
    expect(second.departments[0].name).toBe('市住房城乡建设局');
  });

  it('accepts only own string route options and safely derives local state', async () => {
    const { createReportReminderFixture } = await import('./mock/report-reminder');
    const inheritedOptions = Object.create({
      departmentIds: 'environment',
      prototypeScene: 'validation',
      taskIds: 'inherited-task',
    });

    expect(createReportReminderFixture(inheritedOptions)).toMatchObject({
      selectedDepartmentIds: ['housing', 'agriculture'],
      selectedChannelIds: ['in-app', 'sms'],
      sourceTaskIds: [],
      showChannelError: false,
    });
    expect(
      createReportReminderFixture({
        departmentIds: 'environment,housing,unknown',
        prototypeScene: 'validation',
        taskIds: 'housing-sales-area,urban-renewal-investment',
      }),
    ).toMatchObject({
      selectedDepartmentIds: ['environment', 'housing'],
      selectedChannelIds: [],
      sourceTaskIds: ['housing-sales-area', 'urban-renewal-investment'],
      showChannelError: true,
      preview: {
        selectedDepartmentCount: 2,
        selectedOwnerCount: 3,
      },
    });
    expect(
      createReportReminderFixture({
        departmentIds: 42,
        prototypeScene: ['validation'],
        taskIds: null,
      }),
    ).toMatchObject({
      selectedDepartmentIds: ['housing', 'agriculture'],
      selectedChannelIds: ['in-app', 'sms'],
      sourceTaskIds: [],
      showChannelError: false,
    });
    expect(createReportReminderFixture(null)).toMatchObject({
      selectedDepartmentIds: ['housing', 'agriculture'],
      selectedChannelIds: ['in-app', 'sms'],
      sourceTaskIds: [],
      showChannelError: false,
    });
  });

  it('renders the approved reminder targets, channels, preview, audit note, and action', () => {
    [
      '<s-layout navbar="none"',
      '发送催办',
      '确认对象与通知渠道',
      '催办对象',
      '通知渠道',
      '催办内容预览',
      '确认发送催办',
      '催办记录将写入操作日志，便于后续追踪',
      'fixture.departments',
      'fixture.channels',
      'fixture.preview.message',
      'createReportReminderFixture',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toContain('prototype-page-scaffold');
  });

  it('uses the approved full-page visual canvas for the confirmation scene', () => {
    const canvasPath = path.resolve(
      process.cwd(),
      'region/components/report-reminder-prototype-canvas.vue',
    );
    const assetPath = path.resolve(
      process.cwd(),
      'static/region/report-reminder-prototype-16.png',
    );

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(assetPath)).toBe(true);
    expect(pageSource).toContain('report-reminder-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
  });

  it('forwards raw route options and keeps selection and validation state local', () => {
    expect(pageSource).toMatch(
      /onLoad\(\(options = \{\}\) => \{\s*fixture\.value = createReportReminderFixture\(options\);/,
    );
    expect(pageSource).not.toMatch(/(?:departmentIds|prototypeScene|taskIds):\s*options\./);
    [
      'const toggleFrozenId =',
      'Object.freeze(ids.includes(id)',
      'selectedDepartmentIds.value = toggleFrozenId(',
      'selectedChannelIds.value = toggleFrozenId(',
      'channelError.value =',
      'toggleDepartment',
      'toggleChannel',
      'restoreChannels',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
  });

  it('supports keyboard navigation and local success routing without visual shortcuts', () => {
    [
      'aria-label="返回"',
      ':aria-label="`选择催办对象${department.name}`"',
      ':aria-label="`选择通知渠道${channel.name}`"',
      'aria-label="确认发送催办"',
      'aria-label="查看未选择渠道校验状态"',
      '@keydown.enter.prevent',
      '@keydown.space.prevent',
      "'/pages/region/reminder-success'",
      'sheep.$router.back()',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toMatch(
      /PrototypePageScaffold|MobileApi|PrototypeGateway|fetch\(|\/app-api\//,
    );
    expect(pageSource).not.toMatch(/<svg|data:image\/|::(before|after)|[\u{1F300}-\u{1FAFF}]/u);
    expect(pageSource).not.toContain('@/e2e/visual/references');
    expect(pageSource).not.toContain('document.querySelector');
  });

  it('uses an exact app API allowlist with bare-root and masquerade regressions', () => {
    expect(e2eSource).toContain("new Set(['/app-api/member/user/get'])");
    expect(e2eSource).toContain("pathname === '/app-api'");
    expect(e2eSource).toContain("pathname.startsWith('/app-api/')");
    expect(e2eSource).toContain('!frameworkApiAllowlist.has(pathname)');
    expect(e2eSource).toContain("'http://127.0.0.1:18300/app-api'");
    expect(e2eSource).toContain('/app-api/member/user/get-shadow');
    expect(e2eSource).toContain('/app-api/member/user/get/child');
    expect(e2eSource).toContain('maxDiffPixelRatio: 0');
    expect(e2eSource).toContain('expect(result.diffPixelRatio).toBe(0)');
    expect(e2eSource.match(/attachDiagnostics\(page\)/g)?.length || 0).toBe(5);
  });

  it('defines a dedicated visual gate for the validation prompt state', () => {
    expect(fs.existsSync(validationE2ePath)).toBe(true);
    if (!fs.existsSync(validationE2ePath)) return;

    const validationE2eSource = fs.readFileSync(validationE2ePath, 'utf8');
    [
      "'17-reminder-validation'",
      "'17-催办确认-校验提示.png'",
      '请至少选择一种通知方式',
      '恢复已选择渠道',
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      "finalResult).toBe('passed')",
    ].forEach((fragment) => expect(validationE2eSource).toContain(fragment));
    expect(validationE2eSource).toContain("pathname === '/app-api'");
    expect(validationE2eSource).toContain("pathname.startsWith('/app-api/')");
  });
});
