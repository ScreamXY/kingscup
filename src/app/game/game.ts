import { Component, Injector, afterNextRender, computed, inject, viewChild } from '@angular/core';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Card } from '../card/card';
import { PipRank, SUITS, displayName } from '../shared/card';
import { Rule } from '../shared/rule';
import { GameStore } from '../stores/game-store';
import { RulesStore } from '../stores/rules-store';

/** The ranks worth tallying during play, in display order. */
const TALLY_RANKS: readonly PipRank[] = ['king', 'five', 'seven', 'eight', 'ten', 'queen'];

@Component({
  selector: 'app-game',
  imports: [Card, MatButtonModule, MatProgressBarModule],
  templateUrl: './game.html',
  styleUrl: './game.scss',
})
export class Game {
  public readonly store = inject(GameStore);
  private readonly rulesStore = inject(RulesStore);
  private readonly injector = inject(Injector);
  private readonly dealButton = viewChild<MatButton>('dealButton');

  /** Each tallied rank appears once per suit in the deck. */
  public readonly cardsPerRank = SUITS.length;

  /** The rule proclaimed by the card currently in play, shown as a decree. */
  public readonly currentRule = computed<Rule | null>(() => {
    const card = this.store.currentCard();
    return card ? this.rulesStore.ruleFor(card) : null;
  });

  /** What a screen reader says after each draw. */
  public readonly announcement = computed(() => {
    const card = this.store.currentCard();
    const rule = this.currentRule();
    if (!card || !rule) {
      return '';
    }
    const outcome = this.store.gameEnd()
      ? ['All four kings are out. The game is over.']
      : [rule.title, rule.text];
    return [displayName(card), ...outcome].filter((part) => part !== '').join('. ');
  });

  /** One tally row per tracked rank, labelled with its (editable) rule title, or the rank without one. */
  public readonly stats = computed(() =>
    TALLY_RANKS.map((rank) => ({
      rank,
      label: this.rulesStore.ruleForRank(rank).title || rank,
      count: this.store.counts()[rank],
    })),
  );

  public start(): void {
    this.store.start();
    this.focusDealButton();
  }

  public resume(): void {
    this.store.resume();
    this.focusDealButton();
  }

  /** The clicked button is removed from the page, so move focus to the next action. */
  private focusDealButton(): void {
    afterNextRender(() => this.dealButton()?.focus(), { injector: this.injector });
  }
}
