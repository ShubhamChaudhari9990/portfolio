import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { PortfolioDataService } from '../shared/portfolio-data.service';

export interface TechItem {
  name: string;
  icon: string;
  color: string;
  category: string;
  invertOnDark?: boolean;
}

export interface ProjectSlide {
  src: string;
  caption: string;
}

export interface ShowcaseProject {
  id: string;
  title: string;
  subtitle: string;
  category: 'auth' | 'crud' | 'desktop';
  categoryLabel: string;
  description: string;
  highlights: string[];
  tags: string[];
  slides: ProjectSlide[];
  activeSlide: number;
  accent: string;
}

interface FilterOption {
  id: 'all' | 'auth' | 'crud' | 'desktop';
  label: string;
}

@Component({
  selector: 'app-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.css'],
})
export class ProjectsComponent implements OnInit, OnDestroy {
  about: any;
  activeFilter: FilterOption['id'] = 'all';

  readonly filters: FilterOption[] = [
    { id: 'all', label: 'All Projects' },
    { id: 'auth', label: 'Auth & Security' },
    { id: 'crud', label: 'Data & CRUD' },
    { id: 'desktop', label: 'Desktop / Java' },
  ];

  readonly techRowOne: TechItem[] = [
    { name: 'Angular', icon: 'assets/logos/angular.svg', color: '#dd0031', category: 'Frontend' },
    { name: 'Ionic', icon: 'assets/logos/ionic.svg', color: '#3880ff', category: 'Mobile' },
    { name: 'Capacitor', icon: 'assets/logos/capacitor.svg', color: '#119eff', category: 'Mobile' },
    { name: 'TypeScript', icon: 'assets/logos/typescript.svg', color: '#3178c6', category: 'Language' },
    { name: 'JavaScript', icon: 'assets/logos/javascript.svg', color: '#f7df1e', category: 'Language' },
    { name: 'RxJS', icon: 'assets/logos/rxjs.svg', color: '#b7178c', category: 'Reactive' },
    { name: 'HTML5', icon: 'assets/logos/html5.svg', color: '#e34f26', category: 'Markup' },
    { name: 'CSS3', icon: 'assets/logos/css3.svg', color: '#264de4', category: 'Styling' },
    { name: 'SCSS', icon: 'assets/logos/scss.svg', color: '#cc6699', category: 'Styling' },
    { name: 'Tailwind CSS', icon: 'assets/logos/tailwindcss.svg', color: '#38bdf8', category: 'Styling' },
    { name: 'Bootstrap', icon: 'assets/logos/bootstrap.svg', color: '#7952b3', category: 'UI' },
    { name: 'Figma', icon: 'assets/logos/figma.svg', color: '#f24e1e', category: 'Design' },
  ];

  readonly techRowTwo: TechItem[] = [
    { name: 'Firebase', icon: 'assets/logos/firebase.svg', color: '#ffca28', category: 'Cloud' },
    { name: 'Firestore', icon: 'assets/logos/firestore.svg', color: '#ffa000', category: 'Database' },
    { name: 'Firebase Auth', icon: 'assets/logos/firebase-auth.svg', color: '#f57c00', category: 'Security' },
    { name: 'Cloud Functions', icon: 'assets/logos/cloud-functions.svg', color: '#4285f4', category: 'Serverless' },
    { name: 'Node.js', icon: 'assets/logos/nodejs.svg', color: '#68a063', category: 'Backend' },
    { name: 'Stripe', icon: 'assets/logos/stripe.svg', color: '#635bff', category: 'Payments' },
    { name: 'Razorpay', icon: 'assets/logos/razorpay.svg', color: '#3395ff', category: 'Payments' },
    { name: 'SendGrid', icon: 'assets/logos/sendgrid.svg', color: '#1a82e2', category: 'Email' },
    { name: 'Twilio', icon: 'assets/logos/twilio.svg', color: '#f22f46', category: 'Messaging' },
    { name: 'GitHub', icon: 'assets/logos/github.svg', color: '#94a3b8', category: 'VCS', invertOnDark: true },
    { name: 'Postman', icon: 'assets/logos/postman.svg', color: '#ff6c37', category: 'API' },
    { name: 'VS Code', icon: 'assets/logos/vscode.svg', color: '#007acc', category: 'Tooling' },
  ];

  projects: ShowcaseProject[] = [
    {
      id: 'firebase-auth',
      title: 'Multi-Provider Auth System',
      subtitle: 'Firebase Authentication Suite',
      category: 'auth',
      categoryLabel: 'Auth & Security',
      description:
        'A complete authentication workflow supporting email/password sign-in, account registration, forgot-password reset links, OAuth social providers (Google, Facebook, GitHub), and SMS phone OTP verification.',
      highlights: [
        'Email, Password Reset & Register flows',
        'Google, Facebook & GitHub OAuth sign-in',
        'Country-code Phone OTP verification',
        'Protected welcome session & sign-out',
      ],
      tags: ['Angular', 'Firebase Auth', 'OAuth', 'Phone OTP'],
      accent: '#38bdf8',
      activeSlide: 0,
      slides: [
        { src: 'assets/login1-opt.jpg', caption: 'Sign In — Email, Social OAuth & Phone Auth options' },
        { src: 'assets/login2-opt.jpg', caption: 'Forgot Password — Email reset link recovery flow' },
        { src: 'assets/login3-opt.jpg', caption: 'Registration — New user account creation screen' },
        { src: 'assets/login4-opt.jpg', caption: 'Phone Authentication — Country code & SMS verification' },
        { src: 'assets/login5.png', caption: 'Authenticated Dashboard — Signed-in header & logout control' },
      ],
    },
    {
      id: 'student-crud',
      title: 'Student Records Manager',
      subtitle: 'Cloud Firestore CRUD Application',
      category: 'crud',
      categoryLabel: 'Data & CRUD',
      description:
        'An interactive Angular Material management dashboard featuring real-time search filtering, paginated records, and modal-driven Create, Read, Update, and Delete workflows synchronized with Firestore.',
      highlights: [
        'Live search & server-friendly pagination',
        'Reactive modal forms for Add & Edit actions',
        'Instant table synchronization with Firestore',
        'Clean Angular Material UI components',
      ],
      tags: ['Angular', 'Angular Material', 'Firestore', 'TypeScript'],
      accent: '#818cf8',
      activeSlide: 0,
      slides: [
        { src: 'assets/crud1.png', caption: 'Records Table — Search, pagination & inline Edit/Delete actions' },
        { src: 'assets/crud2.png', caption: 'Add Student Modal — Validated Material form fields' },
        { src: 'assets/crud3.png', caption: 'Edit Student Modal — Pre-populated update workflow' },
      ],
    },
    {
      id: 'hostel-management',
      title: 'Hostel Management System',
      subtitle: 'Java Desktop Application',
      category: 'desktop',
      categoryLabel: 'Desktop / Java',
      description:
        'A structured desktop management system built with Java for centralized hostel administration — covering student records, room allocations, staff directories, and operational reporting.',
      highlights: [
        'Student & Room allocation modules',
        'Staff records & centralized lookup',
        'Built-in reporting menu & live clock display',
        'Structured desktop navigation bar',
      ],
      tags: ['Java', 'SQL', 'Desktop UI', 'Reporting'],
      accent: '#34d399',
      activeSlide: 0,
      slides: [
        { src: 'assets/hostel-opt.jpg', caption: 'Hostel Management System — Main dashboard & module navigation' },
      ],
    },
  ];

  // Lightbox state
  lightboxOpen = false;
  lightboxProject: ShowcaseProject | null = null;
  lightboxIndex = 0;

  private aboutSub?: Subscription;

  constructor(private portfolioData: PortfolioDataService) {}

  ngOnInit(): void {
    this.aboutSub = this.portfolioData.developerAbout$.subscribe((info) => {
      if (info) {
        this.about = info;
      }
    });
  }

  ngOnDestroy(): void {
    this.aboutSub?.unsubscribe();
    document.body.style.overflow = '';
  }

  get filteredProjects(): ShowcaseProject[] {
    if (this.activeFilter === 'all') {
      return this.projects;
    }
    return this.projects.filter((project) => project.category === this.activeFilter);
  }

  get dynamicProjects(): any[] {
    return Array.isArray(this.about?.projects) ? this.about.projects : [];
  }

  setFilter(filterId: FilterOption['id']): void {
    this.activeFilter = filterId;
  }

  selectSlide(project: ShowcaseProject, index: number, event?: Event): void {
    event?.stopPropagation();
    project.activeSlide = index;
  }

  nextSlide(project: ShowcaseProject, event?: Event): void {
    event?.stopPropagation();
    project.activeSlide = (project.activeSlide + 1) % project.slides.length;
  }

  prevSlide(project: ShowcaseProject, event?: Event): void {
    event?.stopPropagation();
    project.activeSlide =
      (project.activeSlide - 1 + project.slides.length) % project.slides.length;
  }

  openLightbox(project: ShowcaseProject, slideIndex: number = project.activeSlide): void {
    this.lightboxProject = project;
    this.lightboxIndex = slideIndex;
    this.lightboxOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeLightbox(): void {
    this.lightboxOpen = false;
    this.lightboxProject = null;
    document.body.style.overflow = '';
  }

  lightboxNext(event?: Event): void {
    event?.stopPropagation();
    if (!this.lightboxProject) return;
    this.lightboxIndex =
      (this.lightboxIndex + 1) % this.lightboxProject.slides.length;
  }

  lightboxPrev(event?: Event): void {
    event?.stopPropagation();
    if (!this.lightboxProject) return;
    this.lightboxIndex =
      (this.lightboxIndex - 1 + this.lightboxProject.slides.length) %
      this.lightboxProject.slides.length;
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.lightboxOpen) return;
    if (event.key === 'Escape') {
      this.closeLightbox();
    } else if (event.key === 'ArrowRight') {
      this.lightboxNext();
    } else if (event.key === 'ArrowLeft') {
      this.lightboxPrev();
    }
  }

  showProject(project: any): void {
    const rawUrl = String(project?.projectUrl || '').trim();
    if (!rawUrl) return;
    const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  trackById(_index: number, item: ShowcaseProject): string {
    return item.id;
  }

  trackByTech(_index: number, item: TechItem): string {
    return item.name;
  }
}
