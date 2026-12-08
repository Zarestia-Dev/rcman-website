import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

@Directive({ selector: '[rcmanReveal]' })
export class Reveal {
  constructor() {
    const element = inject(ElementRef<HTMLElement>).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (
        !('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        element.getBoundingClientRect().top < window.innerHeight * .88
      ) return;

      element.classList.add('reveal-pending');
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          element.classList.replace('reveal-pending', 'reveal-visible');
          observer.disconnect();
        }
      }, { rootMargin: '0px 0px -24px' });
      observer.observe(element);

      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
