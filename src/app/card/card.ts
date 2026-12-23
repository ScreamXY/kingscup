import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { CardId, displayName } from '../shared/card';
import { Rule } from '../shared/rule';
import { RulesStore } from '../stores/rules-store';

/**
 * Renders a single playing card. The face shows the sprite for `card`; the back
 * shows the rule it triggers. `showFace` sets the initial side and activating
 * the card flips it. Consumers scale the card by setting the `--card-zoom`
 * custom property on the host element.
 */
@Component({
  selector: 'app-card',
  templateUrl: './card.html',
  styleUrl: './card.scss',
})
export class Card {
  private readonly rulesStore = inject(RulesStore);

  public readonly card = input.required<CardId>();
  public readonly showFace = input(true);

  /** Locally toggled side, re-seeded whenever the `showFace` input changes. */
  public readonly showingFace = linkedSignal(() => this.showFace());

  public readonly rule = computed<Rule>(() => this.rulesStore.ruleFor(this.card()));
  public readonly faceClasses = computed(() => `card__face ${this.card()}`);
  /** Names the face. The rule side needs no label: its text is the button's name. */
  public readonly ariaLabel = computed(() =>
    this.showingFace() ? `${displayName(this.card())}. Activate to reveal its rule.` : null,
  );

  public flip(): void {
    this.showingFace.update((showing) => !showing);
  }
}
