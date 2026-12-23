import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardId } from '../shared/card';
import { DEFAULT_RULES } from '../shared/rule';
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
