import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'rcman-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
      <use [attr.href]="'icons.svg#' + name()" />
    </svg>
  `,
  styles: `
    :host { display: inline-flex; width: 1em; height: 1em; flex: none; }
    svg { width: 100%; height: 100%; }
  `,
})
export class Icon {
  readonly name = input.required<string>();
}
