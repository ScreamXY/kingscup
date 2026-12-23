import { Component, computed, inject, input, signal } from '@angular/core';
import { CardId, displayName } from '../shared/card';
import { Rule } from '../shared/rule';
import { RulesStore } from '../stores/rules-store';

/**
 * Renders a single playing card. It starts on its face, the sprite for `card`.
 * Activating it flips it to the rule it triggers. Set `flippable` to false for
 * a plain picture of the face. Consumers scale the card by setting the
 * `--card-zoom` custom property on the host element.
 */
@Component({
  selector: 'app-card',
  templateUrl: './card.html',
  styleUrl: './card.scss',
})
export class Card {
  private readonly rulesStore = inject(RulesStore);

  public readonly card = input.required<CardId>();
  public readonly flippable = input(true);

  public readonly showingFace = signal(true);

  public readonly rule = computed<Rule>(() => this.rulesStore.ruleFor(this.card()));
  public readonly faceClasses = computed(() => `card__face ${this.card()}`);
  public readonly name = computed(() => displayName(this.card()));
  /** Names the face. The rule side needs a label only when it is blank: its text is the button's name. */
  public readonly ariaLabel = computed(() => {
    if (this.showingFace()) {
      return `${this.name()}. Activate to reveal its rule.`;
    }
    const { title, text } = this.rule();
    return title || text ? null : `${this.name()}. It has no rule.`;
  });

  public flip(): void {
    this.showingFace.update((showing) => !showing);
  }
}
