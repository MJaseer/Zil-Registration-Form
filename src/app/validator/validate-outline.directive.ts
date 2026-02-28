import {
  Directive,
  ElementRef,
  HostBinding,
  HostListener,
  Input,
  OnDestroy,
  Optional,
  Renderer2,
  Self,
} from '@angular/core';
import { ControlContainer, NgControl } from '@angular/forms';
import { Subscription } from 'rxjs';

@Directive({
  selector: '[appValidateOutline]',
  standalone: true,
})
export class ValidateOutlineDirective implements OnDestroy {
  private statusSub?: Subscription;
  private errorElement: HTMLElement | null = null;
  @Input('appValidateOutline') controlName?: string;
  constructor(
    @Self() @Optional() private control: NgControl,
    private el: ElementRef,
    private renderer: Renderer2,
    @Optional() private parentContainer: ControlContainer,
  ) {
    // Listen for changes to the input status
    if (this.control) {
      this.statusSub = this.control.statusChanges?.subscribe(() =>
        this.updateUI(),
      );
    }
    // If applied to a div, we watch the parent form's status
    else if (this.parentContainer) {
      this.statusSub = this.parentContainer.statusChanges?.subscribe(() =>
        this.updateUI(),
      );
    }
  }

  // Listen for blur to ensure validation shows up after user leaves the field
  @HostListener('blur') onBlur() {
    this.updateUI();
  }

  @HostBinding('style.border')
  get errorBorder() {
    // Logic to find the right control
    const ctrl =
      this.control?.control ||
      (this.controlName
        ? this.parentContainer?.control?.get(this.controlName)
        : null);

    const isInvalid = ctrl?.invalid && (ctrl?.touched || ctrl?.dirty);
    return isInvalid ? '1px solid #e24c4c' : '1px solid transparent';
  }

  updateUI() {
    const isInvalid =
      this.control?.invalid && (this.control?.touched || this.control?.dirty);

    // Clean up old message
    if (this.errorElement) {
      this.renderer.removeChild(
        this.el.nativeElement.parentElement,
        this.errorElement,
      );
      this.errorElement = null;
    }

    // Apply PrimeNG error border class
    if (isInvalid) {
      this.renderer.addClass(this.el.nativeElement, 'ng-invalid');
      this.renderer.addClass(this.el.nativeElement, 'ng-dirty');
      this.renderMessage();
    } else {
      this.renderer.removeClass(this.el.nativeElement, 'ng-invalid');
    }
  }

  renderMessage() {
    const errors = this.control?.errors;
    if (!errors) return;

    this.errorElement = this.renderer.createElement('small');
    this.renderer.addClass(this.errorElement, 'p-error'); // PrimeNG style
    this.renderer.setStyle(this.errorElement, 'display', 'block');
    this.renderer.setStyle(this.errorElement, 'margin-top', '2px');

    const message = this.getErrorMessage(errors);
    this.renderer.setProperty(this.errorElement, 'innerText', message);

    this.renderer.appendChild(
      this.el.nativeElement.parentElement,
      this.errorElement,
    );
  }

  private getErrorMessage(errors: any): string {
    if (errors['required']) return 'This field is required';
    if (errors['email']) return 'Invalid email address';
    if (errors['minlength'])
      return `Minimum ${errors['minlength'].requiredLength} characters required`;
    if (errors['maxlength'])
      return `Maximum ${errors['maxlength'].requiredLength} characters allowed`;
    if (errors['min']) return `Must be at least ${errors['min'].min}`;
    if (errors['max']) return `Must be no more than ${errors['max'].max}`;
    if (errors['mustMatch']) return 'Passwords do not match';
    return 'Invalid value';
  }

  ngOnDestroy() {
    this.statusSub?.unsubscribe();
  }
}
