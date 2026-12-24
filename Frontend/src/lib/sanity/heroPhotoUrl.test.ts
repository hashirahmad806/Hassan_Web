import { expect, it } from 'vitest';
import { heroPhotoUrl } from './heroPhotoUrl';

const asset = { _ref: 'image-abc123-1000x800-jpg' };

it('points to the photo in the size of the homepage', () => {
  expect(heroPhotoUrl('https://cdn/p/d', { asset })).toBe(
    'https://cdn/p/d/abc123-1000x800.jpg?w=1100&h=1200&fit=crop&auto=format',
  );
});

it('keeps the crop and the focus point from the dashboard', () => {
  const url = heroPhotoUrl('f', {
    asset,
    crop: { left: 0.1, right: 0.1, top: 0, bottom: 0.5 },
    hotspot: { x: 0.5, y: 0.25 },
  });
  expect(url).toContain('&rect=100,0,800,400');
  expect(url).toContain('&crop=focalpoint&fp-x=0.500&fp-y=0.500');
});

it('gives nothing without a photo', () => {
  expect(heroPhotoUrl('f', null)).toBe('');
  expect(heroPhotoUrl('f', {})).toBe('');
});
