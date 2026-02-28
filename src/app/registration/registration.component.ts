import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ValidateOutlineDirective } from '../validator/validate-outline.directive';
import { ButtonModule } from 'primeng/button';
import { Message} from 'primeng/message';
import { RadioButtonModule } from 'primeng/radiobutton';
export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Prefer Not to Say'
}

@Component({
  selector: 'app-registration',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    ValidateOutlineDirective,
    ButtonModule,
    Message,
    RadioButtonModule
  ],
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.css',
})
export class RegistrationComponent {
  private _fb = inject(FormBuilder);
  message: String | null = null;
genderOptions = Object.values(Gender);
  registrationForm = this._fb.group(
    // Registration form with validators
    {
      firstName: [
        '',
        [Validators.required, Validators.minLength(5), Validators.maxLength(5)],
      ],
      lastName: ['', [Validators.maxLength(10)]],
      age: ['', [Validators.required, Validators.min(17), Validators.max(20)]],
      email: ['', [Validators.required, Validators.email]],
      gender: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: [''],
    },
    { validators: this.passwordMustMatchValidator },
  );

  passwordMustMatchValidator(control: AbstractControl) {
    // Custom validator to check if password and confirmPassword match
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (
      password &&
      confirmPassword &&
      password.value !== confirmPassword.value
    ) {
      confirmPassword.setErrors({ mustMatch: true });
      return { mustMatch: true };
    }
    return null;
  }

  onSubmit(){
    this.message = "Form submitted successfully!";
  }
}
