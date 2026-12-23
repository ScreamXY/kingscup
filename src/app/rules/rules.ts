import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Card } from '../card/card';
import { RulesStore } from '../stores/rules-store';

@Component({
  selector: 'app-rules',
  imports: [Card, RouterLink],
  templateUrl: './rules.html',
  styleUrl: './rules.scss',
})
export class Rules {
  public readonly ruleCards = inject(RulesStore).ruleCards;
}
