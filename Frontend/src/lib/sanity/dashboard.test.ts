import { describe, expect, it } from 'vitest';
import { isTrustedDashboard, toEditAttribute } from './dashboard';

describe('click-to-edit safety', () => {
  it('only trusts the clinic dashboard', () => {
    expect(isTrustedDashboard('https://hassanbds.sanity.studio/')).toBe(true);
    expect(isTrustedDashboard('https://evil.example/?https://hassanbds.sanity.studio')).toBe(false);
    expect(isTrustedDashboard('https://hassanbds.sanity.studio.evil.example/')).toBe(false);
    expect(isTrustedDashboard('')).toBe(false);
  });

  it('marks nothing for ordinary visitors', () => {
    expect(toEditAttribute(false, 'homePage', 'homePage', 'heroHeading')).toEqual({});
  });

  it('marks the field to open inside the dashboard', () => {
    expect(toEditAttribute(true, 'homePage', 'homePage', 'heroHeading')['data-sanity']).toContain(
      'path=heroHeading',
    );
  });
});
