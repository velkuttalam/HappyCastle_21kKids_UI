import { Component } from '@angular/core';
import { ContactService, ContactFormData } from '../../services/contact.service';

@Component({
  selector: 'app-contact-us',
  templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.css'
})
export class ContactUsComponent {
  // Form data model
  contactForm: ContactFormData = {
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  };

  // Form state
  isSubmitting: boolean = false;
  submitSuccess: boolean = false;
  submitError: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(private contactService: ContactService) { }

  /**
   * Handle form submission
   */
  onSubmit(): void {
    // Reset status messages
    this.submitSuccess = false;
    this.submitError = false;
    this.errorMessage = '';
    this.successMessage = '';

    // Validate form
    if (!this.validateForm()) {
      return;
    }

    // Set submitting state
    this.isSubmitting = true;

    // Send contact email
    this.contactService.sendContactEmail(this.contactForm).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.submitSuccess = true;
        this.successMessage = response.message || 'Your message has been sent successfully! We\'ll get back to you soon.';
        
        // Reset form after successful submission
        this.resetForm();

        // Auto-hide success message after 5 seconds
        setTimeout(() => {
          this.submitSuccess = false;
        }, 5000);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.submitError = true;
        this.errorMessage = error.error?.message || 'Failed to send message. Please try again later.';
        console.error('Contact form submission error:', error);

        // Auto-hide error message after 7 seconds
        setTimeout(() => {
          this.submitError = false;
        }, 7000);
      }
    });
  }

  /**
   * Validate form data
   */
  private validateForm(): boolean {
    // Check required fields
    if (!this.contactForm.fullName || !this.contactForm.fullName.trim()) {
      this.submitError = true;
      this.errorMessage = 'Please enter your full name.';
      return false;
    }

    if (!this.contactForm.email || !this.contactForm.email.trim()) {
      this.submitError = true;
      this.errorMessage = 'Please enter your email address.';
      return false;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.contactForm.email)) {
      this.submitError = true;
      this.errorMessage = 'Please enter a valid email address.';
      return false;
    }

    if (!this.contactForm.subject || !this.contactForm.subject.trim()) {
      this.submitError = true;
      this.errorMessage = 'Please enter a subject.';
      return false;
    }

    if (!this.contactForm.message || !this.contactForm.message.trim()) {
      this.submitError = true;
      this.errorMessage = 'Please enter your message.';
      return false;
    }

    return true;
  }

  /**
   * Reset form to initial state
   */
  private resetForm(): void {
    this.contactForm = {
      fullName: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    };
  }
}
