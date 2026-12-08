import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject,
  signal, viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

import { Icon } from './icon';
import { LanguagePreference } from './language';

const flowIntervalMs = 4000;

@Component({
  selector: 'rcman-blueprint',
  imports: [Icon, MatButtonModule],
  templateUrl: './blueprint.html',
  styleUrl: './blueprint.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Blueprint {
  protected readonly t = inject(LanguagePreference).text;
  private readonly schematic = viewChild.required<ElementRef<HTMLElement>>('schematic');
  private inViewport = false;
  private reducedMotion?: MediaQueryList;
  private timer?: ReturnType<typeof setInterval>;
  protected readonly paused = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const schematic = this.schematic().nativeElement;
      const listeners = new AbortController();
      const updatePlayback = () => this.updatePlayback();

      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion.addEventListener('change', updatePlayback, { signal: listeners.signal });
      schematic.ownerDocument.addEventListener('visibilitychange', updatePlayback, { signal: listeners.signal });
      destroyRef.onDestroy(() => {
        listeners.abort();
        clearInterval(this.timer);
      });

      if (!('IntersectionObserver' in window)) {
        this.inViewport = true;
        this.updatePlayback();
        return;
      }

      const observer = new IntersectionObserver(([entry]) => {
        this.inViewport = entry.isIntersecting && entry.intersectionRatio >= .35;
        this.updatePlayback();
      }, { threshold: .35 });
      observer.observe(schematic);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected togglePlayback(): void {
    this.paused.update(paused => !paused);
    this.updatePlayback();
  }

  private updatePlayback(): void {
    clearInterval(this.timer);
    const schematic = this.schematic().nativeElement;

    if (!this.inViewport || this.paused() || this.reducedMotion?.matches || schematic.ownerDocument.hidden) {
      schematic.classList.remove('flow-playing');
      return;
    }

    this.playFlow(schematic);
    this.timer = setInterval(() => this.playFlow(schematic), flowIntervalMs);
  }

  private playFlow(schematic: HTMLElement): void {
    if (!schematic.classList.contains('flow-playing')) {
      schematic.classList.add('flow-playing');
      return;
    }

    for (const animation of schematic.getAnimations({ subtree: true })) {
      animation.currentTime = 0;
      animation.play();
    }
  }
}
