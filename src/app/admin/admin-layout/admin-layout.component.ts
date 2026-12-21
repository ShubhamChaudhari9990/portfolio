import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminAuthService, AdminAuthState } from '../admin-auth.service';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css'],
})
export class AdminLayoutComponent implements OnInit {
  isDarkTheme = true;
  readonly authState$: Observable<AdminAuthState>;

  constructor(private adminAuth: AdminAuthService) {
    this.authState$ = this.adminAuth.state$;
  }

  ngOnInit(): void {
    try {
      const saved = localStorage.getItem('portfolio-theme');
      this.isDarkTheme = saved !== 'light';
    } catch {
      this.isDarkTheme = true;
    }
    this.applyTheme();
  }

  signInWithGoogle(): void {
    this.adminAuth.signInWithGoogle();
  }

  signOut(): void {
    this.adminAuth.signOut();
  }

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    this.applyTheme();
    try {
      localStorage.setItem('portfolio-theme', this.isDarkTheme ? 'dark' : 'light');
    } catch {
      // Ignore storage errors.
    }
  }

  private applyTheme(): void {
    document.documentElement.setAttribute(
      'data-theme',
      this.isDarkTheme ? 'dark' : 'light'
    );
  }
}
