import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { getExperienceInfo, ExperienceInfo } from '../shared/experience.util';
import { PortfolioDataService } from '../shared/portfolio-data.service';

interface CapabilityCard {
  icon: string;
  title: string;
  description: string;
  accent: string;
}

interface SkillItem {
  name: string;
  icon: string;
  invertOnDark?: boolean;
}

interface SkillGroup {
  icon: string;
  title: string;
  subtitle: string;
  items: SkillItem[];
}

interface TimelineStep {
  period: string;
  title: string;
  description: string;
  tags: string[];
}

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css'],
})
export class AboutComponent implements OnInit, OnDestroy {
  about: any;
  experience: ExperienceInfo = getExperienceInfo();

  readonly capabilities: CapabilityCard[] = [
    {
      icon: 'fa-code',
      title: 'Frontend Engineering',
      description:
        'Modular Angular SPAs with TypeScript, RxJS reactive state, clean routing, and accessible responsive interfaces.',
      accent: '#38bdf8',
    },
    {
      icon: 'fa-mobile',
      title: 'Cross-Platform Mobile',
      description:
        'Hybrid iOS and Android experiences built with Ionic and Capacitor sharing a cohesive codebase with web.',
      accent: '#818cf8',
    },
    {
      icon: 'fa-cloud',
      title: 'Cloud & Serverless',
      description:
        'Firebase Auth, Cloud Firestore data modeling, Cloud Functions, and Node.js APIs engineered for real-time apps.',
      accent: '#34d399',
    },
    {
      icon: 'fa-plug',
      title: 'SaaS Integrations',
      description:
        'Production-grade third-party integrations including Stripe & Razorpay payments, SendGrid email delivery, and Twilio messaging.',
      accent: '#c084fc',
    },
  ];

  readonly skillGroups: SkillGroup[] = [
    {
      icon: 'fa-desktop',
      title: 'Frontend & UI',
      subtitle: 'Interfaces & styling systems',
      items: [
        { name: 'Angular', icon: 'assets/logos/angular.svg' },
        { name: 'TypeScript', icon: 'assets/logos/typescript.svg' },
        { name: 'JavaScript', icon: 'assets/logos/javascript.svg' },
        { name: 'RxJS', icon: 'assets/logos/rxjs.svg' },
        { name: 'HTML5', icon: 'assets/logos/html5.svg' },
        { name: 'CSS3', icon: 'assets/logos/css3.svg' },
        { name: 'SCSS', icon: 'assets/logos/scss.svg' },
        { name: 'Tailwind CSS', icon: 'assets/logos/tailwindcss.svg' },
        { name: 'Bootstrap', icon: 'assets/logos/bootstrap.svg' },
        { name: 'Angular Material', icon: 'assets/logos/angularmaterial.svg' },
      ],
    },
    {
      icon: 'fa-mobile',
      title: 'Mobile & Cross-Platform',
      subtitle: 'Single-codebase delivery',
      items: [
        { name: 'Ionic', icon: 'assets/logos/ionic.svg' },
        { name: 'Capacitor', icon: 'assets/logos/capacitor.svg' },
        { name: 'Responsive Web Design', icon: 'assets/logos/responsive.svg' },
        { name: 'Progressive Web UI', icon: 'assets/logos/pwa.svg' },
      ],
    },
    {
      icon: 'fa-database',
      title: 'Backend, Cloud & Data',
      subtitle: 'APIs, auth & persistence',
      items: [
        { name: 'Firebase', icon: 'assets/logos/firebase.svg' },
        { name: 'Cloud Firestore', icon: 'assets/logos/firestore.svg' },
        { name: 'Firebase Auth', icon: 'assets/logos/firebase-auth.svg' },
        { name: 'Cloud Functions', icon: 'assets/logos/cloud-functions.svg' },
        { name: 'Node.js', icon: 'assets/logos/nodejs.svg' },
        { name: 'SQL', icon: 'assets/logos/sql.svg' },
        { name: 'Java', icon: 'assets/logos/java.svg' },
      ],
    },
    {
      icon: 'fa-wrench',
      title: 'Integrations & Tooling',
      subtitle: 'Payments, comms & workflow',
      items: [
        { name: 'Stripe', icon: 'assets/logos/stripe.svg' },
        { name: 'Razorpay', icon: 'assets/logos/razorpay.svg' },
        { name: 'SendGrid', icon: 'assets/logos/sendgrid.svg' },
        { name: 'Twilio', icon: 'assets/logos/twilio.svg' },
        { name: 'GitHub', icon: 'assets/logos/github.svg', invertOnDark: true },
        { name: 'Postman', icon: 'assets/logos/postman.svg' },
        { name: 'Figma', icon: 'assets/logos/figma.svg' },
        { name: 'VS Code', icon: 'assets/logos/vscode.svg' },
      ],
    },
  ];

  readonly journey: TimelineStep[] = [
    {
      period: '2025 – Present',
      title: 'Full-Stack & Cross-Platform Delivery',
      description:
        'Leading end-to-end feature development across Angular web platforms, Ionic/Capacitor mobile apps, Cloud Functions, and production integrations with Stripe, Razorpay, SendGrid, and Twilio.',
      tags: ['Angular', 'Ionic', 'Capacitor', 'Stripe', 'Razorpay', 'Cloud Functions'],
    },
    {
      period: '2024 – 2025',
      title: 'Cloud Architecture & Real-Time Apps',
      description:
        'Deepened expertise in Firebase Auth (OAuth & Phone OTP), Cloud Firestore modeling, RxJS reactive streams, and scalable component architecture with Node.js backends.',
      tags: ['Firestore', 'Firebase Auth', 'RxJS', 'Node.js', 'SendGrid'],
    },
    {
      period: 'May 2023 – 2024',
      title: 'Core Software Engineering Foundations',
      description:
        'Started building production web interfaces with Angular, TypeScript, HTML5/CSS3, and Bootstrap alongside foundational CRUD systems, SQL, and Java applications.',
      tags: ['TypeScript', 'Angular', 'Bootstrap', 'SQL', 'Java'],
    },
  ];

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
  }

  trackByTitle(_index: number, item: { title: string }): string {
    return item.title;
  }

  trackBySkillName(_index: number, item: SkillItem): string {
    return item.name;
  }
}
