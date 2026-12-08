import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { ChangeDetectionStrategy, Component, computed, inject, resource, signal } from '@angular/core';

import { Blueprint } from './blueprint';
import { Changelog } from './changelog';
import { CopyButton } from './copy-button';
import { defaultCrateMetadata, loadCrateMetadata } from './crate-metadata';
import { examples } from './examples';
import { changelogUrl, repositoryUrl } from './github';
import { Icon } from './icon';
import { LanguagePreference, languages } from './language';
import { Reveal } from './reveal';
import { ThemePreference } from './theme';

@Component({
  selector: 'rcman-root',
  imports: [MatButtonModule, MatMenuModule, Blueprint, Changelog, CopyButton, Icon, Reveal],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly language = inject(LanguagePreference);
  protected readonly languages = languages;
  protected readonly t = this.language.text;
  protected readonly theme = inject(ThemePreference);
  protected readonly currentThemeIcon = computed(
    () => this.themes.find((option) => option.mode === this.theme.current())?.icon ?? 'monitor',
  );

  protected readonly themes = [
    { mode: 'light', icon: 'sun' },
    { mode: 'dark', icon: 'moon' },
    { mode: 'system', icon: 'monitor' },
  ] as const;

  protected readonly install = 'cargo add rcman';
  protected readonly repository = repositoryUrl;
  protected readonly changelog = changelogUrl;
  protected readonly crateMetadata = resource({
    defaultValue: defaultCrateMetadata,
    loader: ({ abortSignal }) => loadCrateMetadata(abortSignal),
  }).value;
  protected readonly licenseNotice = computed(() =>
    this.t().licenseNotice.replace('{license}', this.crateMetadata().license),
  );
  protected readonly apiDocs = 'https://docs.rs/rcman';
  protected readonly crate = 'https://crates.io/crates/rcman';
  protected readonly exampleRepository = this.repository + '/tree/main/examples';
  protected readonly examples = examples;
  protected readonly selection = signal(0);

  protected readonly features = [
    {
      icon: 'layers',
      titleKey: 'profilesTitle',
      descriptionKey: 'profilesBody',
    },
    {
      icon: 'archive',
      titleKey: 'backupsTitle',
      descriptionKey: 'backupsBody',
    },
    {
      icon: 'refresh',
      titleKey: 'reloadTitle',
      descriptionKey: 'reloadBody',
    },
  ] as const;

  protected navigateExamples(event: KeyboardEvent): void {
    const last = this.examples.length - 1;
    const index = this.selection();
    let next: number;

    switch (event.key) {
      case 'ArrowLeft':
        next = index === 0 ? last : index - 1;
        break;
      case 'ArrowRight':
        next = index === last ? 0 : index + 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.selection.set(next);
    (event.currentTarget as HTMLElement).querySelector<HTMLButtonElement>('#example-tab-' + next)?.focus();
  }
}
