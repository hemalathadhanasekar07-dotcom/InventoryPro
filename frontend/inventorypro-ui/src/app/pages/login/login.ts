
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { LoginRequest } from '../../models/login-request';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private auth = inject(Auth);
  private router = inject(Router);

  email = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  onLogin(): void {

    if (!this.email || !this.password) {
      this.errorMessage = 'Please enter email and password.';
      return;
    }

    const loginData: LoginRequest = {
      email: this.email,
      password: this.password
    };

    this.isLoading = true;
    this.errorMessage = '';

    this.auth.login(loginData).subscribe({
      next: (response) => {

        localStorage.setItem('token', response.token);
        localStorage.setItem('email', response.email);
        localStorage.setItem('fullName', response.fullName);
        localStorage.setItem('role', response.role);

        this.isLoading = false;

        if (response.role === 'Admin') {
          this.router.navigate(['/dashboard']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },

      error: (error) => {
        this.isLoading = false;

        this.errorMessage =
          error.status === 401
            ? 'Invalid email or password.'
            : 'Unable to connect to server. Please try again.';
      }
    });
  }
}
