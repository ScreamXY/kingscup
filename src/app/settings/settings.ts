import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Card } from '../card/card';
import { RuleRank } from '../shared/card';
import { RulesStore } from '../stores/rules-store';

@Component({
  selector: 'app-settings',
  imports: [Card, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  private readonly rulesStore = inject(RulesStore);
  private readonly snackBar = inject(MatSnackBar);

  /** One editable row per rank, with its representative card. */
  public readonly rows = this.rulesStore.ruleCards;
  public readonly typedRules = this.rulesStore.typedRules;

  public updateRule(rank: RuleRank, field: 'title' | 'text', value: string): void {
    this.rulesStore.setRule(rank, { ...this.typedRules()[rank], [field]: value });
  }

  public reset(): void {
    this.rulesStore.reset();
    this.snackBar.open('Rules reset to defaults', undefined, { duration: 2500 });
  }
}
