import { describe, expect, it } from 'vitest';
import { openingHours } from './clinicFacts';
import { toSiteContent, type SavedContent } from './mergeContent';
import { pageMeta } from './pageMeta';
import { plainText } from './plainText';

const content = (saved: Partial<SavedContent> = {}) =>
  toSiteContent({ home: null, contact: null, ...saved });

describe('what AI assistants read without running the website', () => {
  it('has one main heading, the address, the hours and the phone number on every page', () => {
    for (const { path } of pageMeta) {
      const text = plainText(path, content());
      expect(text.match(/<h1>/g), path).toHaveLength(1);
      expect(text).toContain('GS Tower');
      expect(text).toContain('Opening hours, Mon – Sat: 03:00 PM – 08:00 PM.');
      expect(text).toContain('href="tel:+923349295638"');
      expect(text).toContain('"openingHours":["Mo-Sa 15:00-20:00"]');
    }
  });

  it('explains the treatments and the problems they help with', () => {
    expect(plainText('/services', content())).toContain('<h3>Root Canal Treatment</h3>');
    expect(plainText('/', content())).toContain('<h3>Tooth pain</h3>');
  });

  it('lists the published papers and the Google Scholar profile', () => {
    const paper = { title: 'Enamel & care', authors: ['A Khan', 'Muhammad Hassan'], year: 2026 };
    const text = plainText('/research', content(), [
      { ...paper, journal: 'Dental Journal', link: 'https://doi.org/10.1/a', abstract: null },
      { title: 'No safe link', link: 'javascript:alert(1)' },
    ]);
    expect(text).toContain('<h3>Enamel &amp; care</h3>');
    expect(text).toContain('<p>A Khan, Muhammad Hassan. Dental Journal. 2026</p>');
    expect(text).toContain('href="https://doi.org/10.1/a"');
    expect(text).not.toContain('javascript:');
    expect(text).toContain('href="https://scholar.google.com/citations?user=HJX5X5QAAAAJ"');
    expect(plainText('/research', content(), [])).not.toContain('<h2>Publications</h2>');
  });

  it('uses what the client saved, but not what he hid', () => {
    const question = { _key: 'q', title: 'Is parking free?', description: 'Yes, <b>always</b>.' };
    const section = { _type: 'questionsSection', questions: [question] };
    const saved = content({
      home: { hiddenSections: ['concerns'] },
      contact: { hours: [{ day: 'Friday', time: '9 AM – 1 PM' }] },
      contactPage: {
        addedSections: [
          { ...section, _key: 'a', heading: 'Questions' },
          { ...section, _key: 'b', heading: 'Secret', isHidden: true },
        ],
      },
    });
    const text = plainText('/contact', saved);
    expect(text).toContain('<h3>Is parking free?</h3><p>Yes, &lt;b&gt;always&lt;/b&gt;.</p>');
    expect(text).toContain('Opening hours, Friday: 9 AM – 1 PM.');
    expect(text).not.toContain('Secret');
    expect(plainText('/', saved)).not.toContain('Tooth pain');
  });
});

it('gives Google only the opening hours it understands', () => {
  expect(
    openingHours([
      { day: 'Monday - Friday', time: '3 pm to 8 pm' },
      { day: 'Every day', time: '12:00 AM – 12:30 PM' },
      { day: 'Sunday', time: 'Closed' },
      { day: 'Holidays', time: '9 AM – 1 PM' },
    ]),
  ).toEqual(['Mo-Fr 15:00-20:00', 'Mo-Su 00:00-12:30']);
});
