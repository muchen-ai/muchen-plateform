import { createDemoSession } from './session';

export const createProfileFixture = () => ({
  ...createDemoSession().userInfo,
  unreadMessages: 3,
  pendingReports: 1,
  pendingReviews: 1,
});
