import { describe, expect, it } from 'vitest';
import { isLeadershipUser } from './session';

describe('leadership session access', () => {
  it('allows only the backend super roles into the leadership app', () => {
    expect(isLeadershipUser({ roles: ['super'] })).toBe(true);
    expect(isLeadershipUser({ roles: ['superAdmin'] })).toBe(true);
    expect(isLeadershipUser({ roles: ['deptAdmin'] })).toBe(false);
    expect(isLeadershipUser({ roles: [] })).toBe(false);
  });

  it('supports the existing role object payload shape', () => {
    expect(isLeadershipUser({ roles: [{ roleCode: 'superAdmin' }] })).toBe(true);
  });
});
