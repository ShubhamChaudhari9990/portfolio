import {
  Component,
  HostListener,
  NgZone,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { getExperienceInfo, ExperienceInfo } from '../shared/experience.util';

interface NavItem {
  id: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-mainmenu',
  templateUrl: './mainmenu.component.html',
  styleUrls: ['./mainmenu.component.css'],
})
export class MainmenuComponent implements OnInit, OnDestroy {
  readonly name = 'Shubham Chaudhari';
  readonly email = 'shubhamchaudhari9990@gmail.com';
  readonly linkedinUrl = 'https://www.linkedin.com/in/shubham-chaudhari-0b89b3242/';
  readonly githubUrl = 'https://github.com/ShubhamChaudhari9990';

  readonly navItems: NavItem[] = [
    { id: 'home', label: 'Home', icon: 'fa-home' },
    { id: 'project', label: 'Projects', icon: 'fa-briefcase' },
    { id: 'about', label: 'About', icon: 'fa-user-o' },
    { id: 'contact', label: 'Contact', icon: 'fa-envelope-o' },
  ];

  activeComponent = 'home';
  isScrolled = false;
  scrollProgress = 0;
  mobileMenuOpen = false;
  profileModalOpen = false;
  isDarkTheme = true;
  experience: ExperienceInfo = getExperienceInfo();

  private sectionObserver?: IntersectionObserver;
  private scrollRafId?: number;
  private readonly boundOnScroll = () => this.scheduleScrollUpdate();
  private avatarTapCount = 0;
  private avatarTapTimer?: ReturnType<typeof setTimeout>;
  private readonly adminShortcutTaps = 5;
  private readonly adminShortcutWindowMs = 1800;

  constructor(private ngZone: NgZone, private router: Router) {}

  ngOnInit(): void {
    this.initTheme();
    this.updateScrollState();
    this.setupSectionObserver();
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.boundOnScroll, { passive: true });
    });
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
    window.removeEventListener('scroll', this.boundOnScroll);
    if (this.scrollRafId !== undefined) {
      cancelAnimationFrame(this.scrollRafId);
    }
    this.resetAvatarTaps();
    this.setBodyScrollLock(false);
  }

  private scheduleScrollUpdate(): void {
    if (this.scrollRafId !== undefined) {
      return;
    }
    this.scrollRafId = requestAnimationFrame(() => {
      this.scrollRafId = undefined;
      const prevScrolled = this.isScrolled;
      const prevProgress = this.scrollProgress;
      this.updateScrollState();
      if (
        prevScrolled !== this.isScrolled ||
        Math.abs(prevProgress - this.scrollProgress) >= 0.2
      ) {
        this.ngZone.run(() => {
          // Trigger change detection only when header state or progress visibly changed.
        });
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.profileModalOpen) {
      this.closeProfileModal();
    } else if (this.mobileMenuOpen) {
      this.mobileMenuOpen = false;
      this.setBodyScrollLock(false);
    }
  }

  private initTheme(): void {
    try {
      const saved = localStorage.getItem('portfolio-theme');
      if (saved === 'light' || saved === 'dark') {
        this.isDarkTheme = saved === 'dark';
      }
    } catch {
      this.isDarkTheme = true;
    }
    this.applyTheme();
  }

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    this.applyTheme();
    try {
      localStorage.setItem('portfolio-theme', this.isDarkTheme ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }

  private applyTheme(): void {
    const theme = this.isDarkTheme ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', this.isDarkTheme ? '#070B14' : '#F8FAFC');
    }
  }

  private updateScrollState(): void {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    this.isScrolled = scrollTop > 24;

    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    this.scrollProgress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
  }

  private setupSectionObserver(): void {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return;
    }

    this.sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          this.activeComponent = visible[0].target.id;
        }
      },
      {
        rootMargin: '-30% 0px -45% 0px',
        threshold: [0.1, 0.25, 0.5, 0.75],
      }
    );

    setTimeout(() => {
      this.navItems.forEach((item) => {
        const target = document.getElementById(item.id);
        if (target) {
          this.sectionObserver?.observe(target);
        }
      });
    }, 100);
  }

  activateComponent(sectionId: string): void {
    this.activeComponent = sectionId;
    this.mobileMenuOpen = false;
    this.setBodyScrollLock(false);

    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  onModalAvatarClick(): void {
    this.avatarTapCount++;
    if (this.avatarTapTimer) {
      clearTimeout(this.avatarTapTimer);
    }

    if (this.avatarTapCount >= this.adminShortcutTaps) {
      this.resetAvatarTaps();
      this.closeProfileModal();
      this.router.navigate(['/admin']);
      return;
    }

    this.avatarTapTimer = setTimeout(
      () => this.resetAvatarTaps(),
      this.adminShortcutWindowMs
    );
  }

  private resetAvatarTaps(): void {
    this.avatarTapCount = 0;
    if (this.avatarTapTimer) {
      clearTimeout(this.avatarTapTimer);
      this.avatarTapTimer = undefined;
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    this.setBodyScrollLock(this.mobileMenuOpen);
  }

  openProfileModal(): void {
    this.resetAvatarTaps();
    this.mobileMenuOpen = false;
    this.profileModalOpen = true;
    this.setBodyScrollLock(true);
  }

  closeProfileModal(): void {
    this.resetAvatarTaps();
    this.profileModalOpen = false;
    this.setBodyScrollLock(false);
  }

  private setBodyScrollLock(locked: boolean): void {
    document.body.style.overflow = locked ? 'hidden' : '';
  }

  openMail(): void {
    const subject = 'Portfolio Inquiry';
    const body = 'Hi Shubham,\n\nI would like to connect regarding ';
    window.location.href = `mailto:${this.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  openLinkedInProfile(): void {
    window.open(this.linkedinUrl, '_blank', 'noopener,noreferrer');
  }

  openGithubProfile(): void {
    window.open(this.githubUrl, '_blank', 'noopener,noreferrer');
  }

  returnTotalExperience(): string {
    return this.experience.decimal;
  }

  trackByNavId(_index: number, item: NavItem): string {
    return item.id;
  }
}
