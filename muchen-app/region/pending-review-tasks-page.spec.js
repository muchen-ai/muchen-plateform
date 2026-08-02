import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createReportingFixture } from './mock/reporting';

const source = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/reporting-tasks.vue'),
  'utf8',
);

describe('prototype 34 pending review tasks page', () => {
  it('provides the two review tasks and their approved workflow states', () => {
    const review = createReportingFixture().tasks.filter((task) => task.status === 'review');

    expect(review).toHaveLength(2);
    expect(review.map((task) => task.title)).toEqual(['规上工业增加值增速', '市场主体新增数量']);
    expect(review.map((task) => task.reviewStatus)).toEqual(['部门审核中', '预计今日完成']);
    expect(review.map((task) => task.submittedAt)).toEqual(['07-26 16:20', '07-25 10:12']);
    expect(review.every((task) => task.period === '2026年6月')).toBe(true);
  });

  it('renders a review progress flow instead of the pending report action', () => {
    [
      'reporting-review-card',
      'reporting-review-card__step',
      '已提交',
      '部门审核',
      '归集入库',
      'reviewStatus',
      'submittedAt',
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('uses the bundled calendar icon rather than drawing a clock in CSS', () => {
    expect(source).toContain('<uni-icons type="calendar" size="27" color="#7c8491" />');
    expect(source).not.toContain('reporting-review-card__clock');
    expect(source).not.toMatch(/reporting-review-card__clock::(before|after)/);
  });

  it('uses the approved review canvas only for the explicit review visual scene', () => {
    expect(source).toContain('PendingReviewTasksPrototypeCanvas');
    expect(source).toContain("options?.prototypeVisual === '1' && options?.prototypeScene === 'review'");
    expect(source).toContain('v-else-if="isReviewPrototypeCanvas"');
  });
});
