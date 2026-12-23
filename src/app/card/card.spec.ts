import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardId } from '../shared/card';
import { DEFAULT_RULES } from '../shared/rule';
import { RulesStore } from '../stores/rules-store';
import { Card } from './card';

describe('Card', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  function createCard(card: CardId, flippable = true): ComponentFixture<Card> {
    const fixture = TestBed.createComponent(Card);
    fixture.componentRef.setInput('card', card);
    fixture.componentRef.setInput('flippable', flippable);
    fixture.detectChanges();
    return fixture;
  }

  it('shows the face by default and prompts to reveal the rule', () => {
    const card = createCard('hearts_king').componentInstance;
    expect(card.showingFace()).toBe(true);
    expect(card.ariaLabel()).toBe('King of Hearts. Activate to reveal its rule.');
  });

  it('resolves the rule for its card from the rules store', () => {
    const card = createCard('hearts_king').componentInstance;
    expect(card.rule()).toEqual(DEFAULT_RULES.king);
  });

  it('flip() toggles the shown side and lets the rule text name the button', () => {
    const fixture = createCard('hearts_king');
    fixture.componentInstance.flip();
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');

    expect(fixture.componentInstance.showingFace()).toBe(false);
    expect(button?.hasAttribute('aria-label')).toBe(false);
    expect(button?.textContent).toContain(DEFAULT_RULES.king.text);
  });

  it('shows no empty heading when its rule has no title', () => {
    TestBed.inject(RulesStore).setRule('king', { title: ' ', text: 'Everyone drinks.' });
    const el = createCard('hearts_king').nativeElement as HTMLElement;

    expect(el.querySelector('.card__title')).toBeNull();
    expect(el.querySelector('.card__text')?.textContent).toBe('Everyone drinks.');
  });

  it('still names the button when its rule is blank', async () => {
    TestBed.inject(RulesStore).setRule('king', { title: ' ', text: '' });
    const fixture = createCard('hearts_king');
    fixture.componentInstance.flip();
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');

    expect(button?.getAttribute('aria-label')).toBe('King of Hearts. It has no rule.');
  });

  it('encodes the card id in the face classes', () => {
    const card = createCard('clubs_two').componentInstance;
    expect(card.faceClasses()).toBe('card__face clubs_two');
  });

  it('is a plain picture when it is not flippable', () => {
    const el = createCard('hearts_king', false).nativeElement as HTMLElement;

    expect(el.querySelector('button')).toBeNull();
    expect(el.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('King of Hearts');
    expect(el.querySelector('.card__face')).not.toBeNull();
  });

  it('renders a native button whose aria-pressed reflects the side', () => {
    const fixture = createCard('joker_black');
    const button = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="card-joker_black"]',
    );
    expect(button?.tagName).toBe('BUTTON');
    expect(button?.getAttribute('aria-label')).toBe('Black Joker. Activate to reveal its rule.');
    expect(button?.getAttribute('aria-pressed')).toBe('false');
  });

  it('flips when its element is clicked', () => {
    const fixture = createCard('joker_black');
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '[data-testid="card-joker_black"]',
    );
    button?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.showingFace()).toBe(false);
    expect(button?.getAttribute('aria-pressed')).toBe('true');
  });
});
