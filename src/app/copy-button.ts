import { Clipboard } from '@angular/cdk/clipboard';
import { MatButtonModule } from '@angular/material/button';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';

import { Icon } from './icon';
import { LanguagePreference } from './language';

@Component({
  selector: 'rcman-copy',
  imports: [MatButtonModule, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let feedback = status();
    <button mat-icon-button type="button" [attr.aria-label]="label() ?? t().copyCommand" (click)="copy()">
      <rcman-icon matButtonIcon [name]="feedback === 'copied' ? 'check' : 'copy'" />
    </button>
    <span class="sr-only" role="status">{{ feedback ? t()[feedback] : '' }}</span>
  `,
  styles: `
    :host { display: inline-flex; }
  `,
})
export class CopyButton {
  private readonly clipboard = inject(Clipboard);
  protected readonly t = inject(LanguagePreference).text;
  private resetTimer?: ReturnType<typeof setTimeout>;

  readonly value = input.required<string>();
  readonly label = input<string>();
  protected readonly status = signal<'copied' | 'copyFailed' | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.resetTimer));
  }

  protected copy(): void {
    clearTimeout(this.resetTimer);
    const success = this.clipboard.copy(this.value());
    this.status.set(success ? 'copied' : 'copyFailed');
    this.resetTimer = setTimeout(() => this.status.set(null), 2400);
  }
}
