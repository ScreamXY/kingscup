import { Injectable, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

/**
 * Resolves route titles like the router's default strategy. The document title
 * also gets the app name, so browser tabs and bookmarks say which app they
 * belong to. The plain title is exposed as a signal for the shell toolbar.
 */
@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);

  public readonly pageTitle = signal('');

  public override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot);
    if (title !== undefined) {
      this.title.setTitle(`${title} – King's Cup`);
    }
    this.pageTitle.set(title ?? '');
  }
}
