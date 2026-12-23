import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTitleStrategy } from './app-title-strategy';
import { PageNotFound } from './page-not-found/page-not-found';

describe('AppTitleStrategy', () => {
  it('adds the app name to the document title but not to the page title', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'rules', title: 'Rules', component: PageNotFound }]),
        { provide: TitleStrategy, useExisting: AppTitleStrategy },
      ],
    });
    await RouterTestingHarness.create('/rules');

    expect(TestBed.inject(Title).getTitle()).toBe("Rules – King's Cup");
    expect(TestBed.inject(AppTitleStrategy).pageTitle()).toBe('Rules');
  });
});
