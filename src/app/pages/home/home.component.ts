import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { getExperienceInfo, ExperienceInfo } from '../shared/experience.util';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit, OnDestroy {
  @Output() navigate = new EventEmitter<string>();

  readonly name = 'Shubham Chaudhari';
  readonly email = 'shubhamchaudhari9990@gmail.com';
  readonly linkedinUrl = 'https://www.linkedin.com/in/shubham-chaudhari-0b89b3242/';
  readonly githubUrl = 'https://github.com/ShubhamChaudhari9990';

  readonly roles: string[] = [
    'Full-Stack Developer',
    'Angular & TypeScript Specialist',
    'Firebase & Cloud Engineer',
    'Ionic & Capacitor Developer',
  ];

  experience: ExperienceInfo = getExperienceInfo();
  currentRole = '';
  displayedExperience = '0.0';
  displayedTechCount = 0;
  portraitTiltTransform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
  spotlightStyle: Record<string, string> = {};

  private roleIndex = 0;
  private charIndex = 0;
  private isDeleting = false;
  private typingTimer?: ReturnType<typeof setTimeout>;
  private countTimers: ReturnType<typeof setInterval>[] = [];
  private tiltRafId?: number;
  private pendingTiltEvent?: MouseEvent;

  ngOnInit(): void {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      this.currentRole = this.roles[0];
      this.displayedExperience = this.experience.decimal;
      this.displayedTechCount = 24;
      return;
    }

    const totalMonths = this.experience.years * 12 + this.experience.months;
    this.currentRole = '';
    this.typingTimer = setTimeout(() => this.runTypewriter(), 350);
    this.animateCount(totalMonths, 900, (val) => {
      this.displayedExperience = `${Math.floor(val / 12)}.${val % 12}`;
    });
    this.animateCount(24, 1200, (v) => (this.displayedTechCount = v));
  }

  ngOnDestroy(): void {
    if (this.typingTimer) {
      clearTimeout(this.typingTimer);
    }
    if (this.tiltRafId !== undefined) {
      cancelAnimationFrame(this.tiltRafId);
    }
    this.countTimers.forEach((timer) => clearInterval(timer));
  }

  private runTypewriter(): void {
    const fullText = this.roles[this.roleIndex];

    if (!this.isDeleting) {
      this.charIndex++;
      this.currentRole = fullText.slice(0, this.charIndex);

      if (this.charIndex === fullText.length) {
        this.isDeleting = true;
        this.typingTimer = setTimeout(() => this.runTypewriter(), 1800);
        return;
      }
      this.typingTimer = setTimeout(() => this.runTypewriter(), 62);
    } else {
      this.charIndex--;
      this.currentRole = fullText.slice(0, this.charIndex);

      if (this.charIndex === 0) {
        this.isDeleting = false;
        this.roleIndex = (this.roleIndex + 1) % this.roles.length;
        this.typingTimer = setTimeout(() => this.runTypewriter(), 320);
        return;
      }
      this.typingTimer = setTimeout(() => this.runTypewriter(), 32);
    }
  }

  private animateCount(
    target: number,
    durationMs: number,
    setter: (value: number) => void
  ): void {
    const steps = 28;
    const stepMs = Math.max(20, Math.round(durationMs / steps));
    let current = 0;
    const timer = setInterval(() => {
      current++;
      const progress = Math.min(1, current / steps);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setter(Math.round(eased * target));
      if (progress >= 1) {
        setter(target);
        clearInterval(timer);
      }
    }, stepMs);
    this.countTimers.push(timer);
  }

  onPortraitMove(event: MouseEvent): void {
    this.pendingTiltEvent = event;
    if (this.tiltRafId !== undefined) {
      return;
    }
    this.tiltRafId = requestAnimationFrame(() => {
      this.tiltRafId = undefined;
      const moveEvent = this.pendingTiltEvent;
      const target = moveEvent?.currentTarget as HTMLElement | null;
      if (!moveEvent || !target) return;
      const rect = target.getBoundingClientRect();
      const relX = (moveEvent.clientX - rect.left) / rect.width;
      const relY = (moveEvent.clientY - rect.top) / rect.height;
      const rotateY = (relX - 0.5) * 14;
      const rotateX = (0.5 - relY) * 14;
      this.portraitTiltTransform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
      this.spotlightStyle = {
        background: `radial-gradient(280px circle at ${(relX * 100).toFixed(1)}% ${(relY * 100).toFixed(1)}%, rgba(56, 189, 248, 0.2), transparent 70%)`,
      };
    });
  }

  onPortraitLeave(): void {
    this.pendingTiltEvent = undefined;
    if (this.tiltRafId !== undefined) {
      cancelAnimationFrame(this.tiltRafId);
      this.tiltRafId = undefined;
    }
    this.portraitTiltTransform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    this.spotlightStyle = {};
  }

  activateComponent(sectionId: string): void {
    this.navigate.emit(sectionId);
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  openExternal(url: string): void {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  openMail(): void {
    window.location.href = `mailto:${this.email}?subject=${encodeURIComponent('Portfolio Inquiry')}`;
  }
}
