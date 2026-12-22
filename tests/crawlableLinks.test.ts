import { describe, expect, it } from 'vitest';
import html from '../index.html?raw';
import { CATALOG } from '../src/data/games';
import { gameCardHTML, type ViewState } from '../src/ui/render';

const live = CATALOG.games.filter((g) => g.status === 'live');
const lab = CATALOG.games.filter((g) => g.status === 'lab');
const view = { snap: { waitlist: {} }, stamping: new Set() } as unknown as ViewState;

describe('links crawlers can follow', () => {
  it.each(live)('index.html names and links $name without JavaScript', (g) => {
    expect(html).toContain(`<a href="${g.url}">${g.name}</a>`);
  });

  it.each([...live, ...lab])('the $name card launches from a real link', (g) => {
    const href = g.url!.replaceAll('&', '&amp;');
    expect(gameCardHTML(view, g, null, 0)).toContain(` btn-lg" href="${href}" data-action="launch"`);
  });

  it('index.html has one h1', () => {
    expect(html.match(/<h1>/g)).toHaveLength(1);
  });
});
