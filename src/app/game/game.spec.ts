import { TestBed } from '@angular/core/testing';
import { CardId } from '../shared/card';
import { DEFAULT_RULES } from '../shared/rule';
import { GameStore } from '../stores/game-store';
import { RulesStore } from '../stores/rules-store';
import { Game } from './game';

describe('Game', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('derives the tally rows from the tracked ranks and their rule titles', () => {
    const game = TestBed.createComponent(Game).componentInstance;

    expect(game.stats().map((stat) => stat.rank)).toEqual([
      'king',
      'five',
      'seven',
      'eight',
      'ten',
      'queen',
    ]);
    expect(game.stats().map((stat) => stat.label)).toEqual([
      DEFAULT_RULES.king.title,
      DEFAULT_RULES.five.title,
      DEFAULT_RULES.seven.title,
      DEFAULT_RULES.eight.title,
      DEFAULT_RULES.ten.title,
      DEFAULT_RULES.queen.title,
    ]);
    expect(game.stats().every((stat) => stat.count === 0)).toBe(true);
  });

  it('relabels a tally row when its rule title is edited', () => {
    const game = TestBed.createComponent(Game).componentInstance;
    const rulesStore = TestBed.inject(RulesStore);

    rulesStore.setRule('queen', { title: 'Quizmaster', text: 'Ask away.' });

    expect(game.stats().at(-1)?.label).toBe('Quizmaster');
  });

  it('announces the drawn card with its rule, and the end of the game', () => {
    const deck: CardId[] = [
      'spades_two',
      'spades_king',
      'hearts_king',
      'clubs_king',
      'diamonds_king',
    ];
    localStorage.setItem('game', JSON.stringify({ deck, drawnCount: 1 }));
    const game = TestBed.createComponent(Game).componentInstance;
    expect(game.announcement()).toBe('');

    game.resume();
    expect(game.announcement()).toBe('Two of Spades. You. You drink two times.');

    while (!game.store.gameEnd()) {
      game.store.draw();
    }
    expect(game.announcement()).toBe('King of Diamonds. All four kings are out. The game is over.');
  });

  it('copes with a rule that has no title', async () => {
    const rule = { title: ' ', text: 'Everyone drinks.' };
    TestBed.inject(RulesStore).setRule('five', rule);
    const deck: CardId[] = ['spades_five', 'spades_two'];
    localStorage.setItem('game', JSON.stringify({ deck, drawnCount: 1 }));
    const fixture = TestBed.createComponent(Game);
    fixture.componentInstance.resume();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance.announcement()).toBe('Five of Spades. Everyone drinks.');
    expect(el.querySelector('.game__decree')?.textContent).toContain(rule.text);
    expect(el.querySelector('.game__decree-title')).toBeNull();
    // The tally still needs a label, so it falls back to the rank.
    expect(fixture.componentInstance.stats().find((stat) => stat.rank === 'five')?.label).toBe(
      'five',
    );
  });

  it('shows the start controls before a game is running', async () => {
    const fixture = TestBed.createComponent(Game);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="start-game"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="deal-card"]')).toBeNull();
  });

  it('renders the deal action and stat grid once a game is started', async () => {
    const fixture = TestBed.createComponent(Game);
    TestBed.inject(GameStore).start();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="deal-card"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="stat-king"]')?.textContent).toContain('/ 4');
  });

  it('shows the face again when a new game starts with the same card', async () => {
    const deck: CardId[] = ['spades_two', 'joker_black'];
    localStorage.setItem('game', JSON.stringify({ deck, drawnCount: 2 }));
    // Equal shuffle keys keep the deck in order, so the new game starts with the same joker.
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const fixture = TestBed.createComponent(Game);
    const card = () =>
      (fixture.nativeElement as HTMLElement).querySelector('[data-testid="card-joker_black"]');

    fixture.componentInstance.resume();
    await fixture.whenStable();
    card()?.dispatchEvent(new Event('click'));
    await fixture.whenStable();
    expect(card()?.getAttribute('aria-pressed')).toBe('true');

    fixture.componentInstance.start();
    await fixture.whenStable();
    expect(card()?.getAttribute('aria-pressed')).toBe('false');
  });
});
