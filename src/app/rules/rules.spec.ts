import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RANKS } from '../shared/card';
import { RulesStore } from '../stores/rules-store';
import { Rules } from './rules';

describe('Rules', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('lists every rule rank in display order with its representative card', () => {
    const rules = TestBed.createComponent(Rules).componentInstance;

    expect(rules.ruleCards().map((entry) => entry.rank)).toEqual(RANKS);
    expect(rules.ruleCards().find((entry) => entry.rank === 'king')?.card).toBe('spades_king');
    expect(rules.ruleCards().find((entry) => entry.rank === 'joker')?.card).toBe('joker_black');
  });

  it('shows the card and the current rule for every rank', async () => {
    TestBed.inject(RulesStore).setRule('two', { title: 'Custom', text: 'My own rule.' });
    const fixture = TestBed.createComponent(Rules);
    await fixture.whenStable();
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('.rules__row');

    expect(rows.length).toBe(RANKS.length);
    const two = rows[RANKS.indexOf('two')];
    expect(two?.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('Two of Spades');
    expect(two?.querySelector('h3')?.textContent).toBe('Custom');
    expect(two?.querySelector('p')?.textContent).toBe('My own rule.');
  });

  it('shows no empty heading when a rule has no title', async () => {
    TestBed.inject(RulesStore).setRule('two', { title: ' ', text: 'My own rule.' });
    const fixture = TestBed.createComponent(Rules);
    await fixture.whenStable();
    const two = (fixture.nativeElement as HTMLElement).querySelectorAll('.rules__row')[
      RANKS.indexOf('two')
    ];

    expect(two?.querySelector('h3')).toBeNull();
    expect(two?.querySelector('p')?.textContent).toBe('My own rule.');
  });
});
