import {
  AfterViewInit,
  Directive,
  ElementRef,
  Input,
  OnDestroy,
  Renderer2,
} from '@angular/core';

export type RevealDirection =
  | ''
  | 'fade-up'
  | 'fade-down'
  | 'fade-left'
  | 'fade-right'
  | 'scale-in';

@Directive({
  selector: '[appRevealOnScroll]',
})
export class RevealOnScrollDirective implements AfterViewInit, OnDestroy {
  @Input('appRevealOnScroll') direction: RevealDirection = 'fade-up';
  @Input() revealDelay = 0;
  @Input() revealThreshold = 0.14;

  private observer?: IntersectionObserver;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2
  ) {}

  ngAfterViewInit(): void {
    const nativeEl = this.el.nativeElement;

    if (this.revealDelay > 0) {
      nativeEl.style.setProperty('--reveal-delay', `${this.revealDelay}ms`);
    }

    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      this.renderer.addClass(nativeEl, 'is-revealed');
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.renderer.addClass(nativeEl, 'is-revealed');
            this.observer?.unobserve(nativeEl);
          }
        });
      },
      {
        threshold: this.revealThreshold,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    this.observer.observe(nativeEl);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
