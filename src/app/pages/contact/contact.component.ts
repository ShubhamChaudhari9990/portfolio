import { Component } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css'],
})
export class ContactComponent {
  readonly email = 'shubhamchaudhari9990@gmail.com';
  readonly linkedinUrl = 'https://www.linkedin.com/in/shubham-chaudhari-0b89b3242/';
  readonly githubUrl = 'https://github.com/ShubhamChaudhari9990';

  myForm: FormGroup;
  isSubmitting = false;
  submitSuccess = false;
  emailCopied = false;

  constructor(
    public afs: AngularFirestore,
    public fb: FormBuilder,
    private toastr: ToastrService
  ) {
    this.myForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      message: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  submitContact(): void {
    if (!navigator.onLine) {
      this.toastr.warning('Please check your internet connection.');
      return;
    }

    if (this.myForm.invalid) {
      this.myForm.markAllAsTouched();
      this.toastr.warning('Please complete all required fields correctly.');
      return;
    }

    this.isSubmitting = true;
    this.submitSuccess = false;

    const payload = {
      name: String(this.myForm.value.name || '').trim(),
      email: String(this.myForm.value.email || '').trim(),
      message: String(this.myForm.value.message || '').trim(),
      createdAt: new Date().toISOString(),
    };

    this.afs
      .collection('contact')
      .add(payload)
      .then(() => {
        this.isSubmitting = false;
        this.submitSuccess = true;
        this.toastr.success('Message sent successfully! I will get back to you soon.');
        this.myForm.reset();
        setTimeout(() => {
          this.submitSuccess = false;
        }, 4500);
      })
      .catch(() => {
        this.isSubmitting = false;
        this.toastr.error(
          'Unable to send right now. Please reach out directly via email or LinkedIn.'
        );
      });
  }

  copyEmail(): void {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(this.email)
        .then(() => this.showCopiedState())
        .catch(() => this.fallbackCopyEmail());
    } else {
      this.fallbackCopyEmail();
    }
  }

  private fallbackCopyEmail(): void {
    const temp = document.createElement('textarea');
    temp.value = this.email;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    this.showCopiedState();
  }

  private showCopiedState(): void {
    this.emailCopied = true;
    this.toastr.info('Email copied to clipboard');
    setTimeout(() => {
      this.emailCopied = false;
    }, 2400);
  }

  openMail(): void {
    const subject = 'Portfolio Inquiry';
    const body = 'Hi Shubham,\n\nI would like to inquire about ';
    window.location.href = `mailto:${this.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  openLinkedInProfile(): void {
    window.open(this.linkedinUrl, '_blank', 'noopener,noreferrer');
  }

  openGithubProfile(): void {
    window.open(this.githubUrl, '_blank', 'noopener,noreferrer');
  }
}
