import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
})
export class FooterComponent {
  @Output() navigate = new EventEmitter<string>();

  readonly currentYear = new Date().getFullYear();
  readonly name = 'Shubham Chaudhari';
  readonly email = 'shubhamchaudhari9990@gmail.com';
  readonly linkedinUrl = 'https://www.linkedin.com/in/shubham-chaudhari-0b89b3242/';
  readonly githubUrl = 'https://github.com/ShubhamChaudhari9990';

  goTo(sectionId: string): void {
    this.navigate.emit(sectionId);
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openExternal(url: string): void {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  openMail(): void {
    window.location.href = `mailto:${this.email}`;
  }
}
