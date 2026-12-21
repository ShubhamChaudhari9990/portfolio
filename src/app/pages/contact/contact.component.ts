import { Component } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import emailjs from '@emailjs/browser';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';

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
      .collection('contactSubmissions')
      .add(payload)
      .then(() => {
        void this.sendEmailNotification(payload);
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

  private async sendEmailNotification(payload: {
    name: string;
    email: string;
    message: string;
    createdAt: string;
  }): Promise<void> {
    const { serviceId, templateId, publicKey } = environment.emailjs || {};
    if (!serviceId || !templateId || !publicKey) {
      return;
    }

    const templateParams = {
      name: payload.name,
      from_name: payload.name,
      email: payload.email,
      from_email: payload.email,
      reply_to: payload.email,
      message: payload.message,
      submitted_at: new Date(payload.createdAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
      to_name: 'Shubham Chaudhari',
      to_email: this.email,
    };

    try {
      await emailjs.send(serviceId, templateId, templateParams, { publicKey });
    } catch (err) {
      console.warn('EmailJS notification failed:', err);
    }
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
    const senderName = String(this.myForm.get('name')?.value || '').trim();
    const senderEmail = String(this.myForm.get('email')?.value || '').trim();
    const senderMessage = String(this.myForm.get('message')?.value || '').trim();

    const subject = senderName
      ? `Portfolio Inquiry from ${senderName}`
      : "Portfolio Inquiry — Let's Connect";

    const bodyLines = senderMessage
      ? [
          'Hi Shubham,',
          '',
          senderMessage,
          '',
          '---',
          senderEmail ? `Reply to: ${senderEmail}` : '',
          `Best regards,`,
          senderName || '[Your Name]',
        ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      : [
          'Hi Shubham,',
          '',
          'I came across your portfolio (https://shubhamchaudhariportfolio.web.app/) and would like to connect with you.',
          '',
          'Details:',
          '- Purpose: [Job Opportunity / Freelance Project / Collaboration]',
          '- Timeline: ',
          '- Message: ',
          '',
          'Best regards,',
          senderName || '[Your Name]',
        ];

    const body = bodyLines.join('\r\n');
    const mailtoUrl = `mailto:${this.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  }

  openLinkedInProfile(): void {
    window.open(this.linkedinUrl, '_blank', 'noopener,noreferrer');
  }

  openGithubProfile(): void {
    window.open(this.githubUrl, '_blank', 'noopener,noreferrer');
  }
}
