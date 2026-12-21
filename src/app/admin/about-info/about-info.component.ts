import { Component, OnInit } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-about-info',
  templateUrl: './about-info.component.html',
  styleUrls: ['./about-info.component.css'],
})
export class AboutInfoComponent implements OnInit {
  myForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    public afs: AngularFirestore,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.myForm = this.fb.group({
      introduction: ['', [Validators.required, Validators.minLength(10)]],
      skill: ['', Validators.required],
      projectDescription: ['', Validators.required],
      projects: ['', Validators.required],
      contact: ['', Validators.required],
    });
  }

  submitForm(): void {
    if (this.myForm.invalid) {
      this.myForm.markAllAsTouched();
      this.toastr.warning('Please fill in all required fields.');
      return;
    }

    this.isSubmitting = true;
    const payload = {
      ...this.myForm.value,
      profile: 'developer',
      updatedAt: new Date().toISOString(),
    };

    this.afs
      .collection('about')
      .add(payload)
      .then(() => {
        this.isSubmitting = false;
        this.toastr.success('About information saved successfully.');
        this.myForm.reset();
      })
      .catch(() => {
        this.isSubmitting = false;
        this.toastr.error('Failed to save about information.');
      });
  }

  resetForm(): void {
    this.myForm.reset();
  }
}
