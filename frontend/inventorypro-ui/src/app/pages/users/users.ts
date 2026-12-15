
import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface User {
  id: number;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

interface CreateUserRequest {
  fullName: string;
  email: string;
  password: string;
  role: string;
}

interface UpdateUserRequest {
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class Users implements OnInit {

  private apiUrl = 'http://localhost:5168/api/Users';

  users: User[] = [];

  showForm = false;
  isEditMode = false;
  selectedUserId: number | null = null;

  searchText = '';

  fullName = '';
  email = '';
  password = '';
  role = 'Staff';
  isActive = true;

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.loadUsers();
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.http.get<User[]>(this.apiUrl, {
      headers: this.getHeaders()
    }).subscribe({
      next: (data) => {
        this.users = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Users loading error:', error);

        this.errorMessage =
          error.status === 403
            ? 'Access denied. Only Admin users can manage users.'
            : error.status === 401
              ? 'Session expired. Please log in again.'
              : 'Unable to load users.';

        this.loading = false;
      }
    });
  }

  openAddForm(): void {
    this.resetForm();
    this.showForm = true;
    this.isEditMode = false;
  }

  openEditForm(user: User): void {
    this.resetForm();

    this.selectedUserId = user.id;
    this.fullName = user.fullName;
    this.email = user.email;
    this.role = user.role;
    this.isActive = user.isActive;

    this.isEditMode = true;
    this.showForm = true;
  }

  saveUser(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.fullName.trim() || !this.email.trim()) {
      this.errorMessage = 'Please enter the name and email.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    if (!this.isEditMode && this.password.length < 8) {
      this.errorMessage = 'Password must contain at least 8 characters.';
      return;
    }

    this.saving = true;

    if (this.isEditMode && this.selectedUserId !== null) {
      const request: UpdateUserRequest = {
        fullName: this.fullName.trim(),
        email: this.email.trim(),
        role: this.role,
        isActive: this.isActive
      };

      this.http.put<User>(
        `${this.apiUrl}/${this.selectedUserId}`,
        request,
        { headers: this.getHeaders() }
      ).subscribe({
        next: () => {
          this.successMessage = 'User updated successfully!';
          this.showForm = false;
          this.saving = false;
          this.loadUsers();
        },
        error: (error) => {
          console.error('User update error:', error);
          this.errorMessage =
            error.error?.message || 'Unable to update user.';
          this.saving = false;
        }
      });

    } else {
      const request: CreateUserRequest = {
        fullName: this.fullName.trim(),
        email: this.email.trim(),
        password: this.password,
        role: this.role
      };

      this.http.post<User>(
        this.apiUrl,
        request,
        { headers: this.getHeaders() }
      ).subscribe({
        next: () => {
          this.successMessage = 'User created successfully!';
          this.showForm = false;
          this.saving = false;
          this.loadUsers();
        },
        error: (error) => {
          console.error('User creation error:', error);
          this.errorMessage =
            error.error?.message || 'Unable to create user.';
          this.saving = false;
        }
      });
    }
  }

  toggleStatus(user: User): void {
    const request: UpdateUserRequest = {
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isActive: !user.isActive
    };

    this.http.put<User>(
      `${this.apiUrl}/${user.id}`,
      request,
      { headers: this.getHeaders() }
    ).subscribe({
      next: () => {
        this.successMessage = user.isActive
          ? 'User deactivated successfully!'
          : 'User activated successfully!';

        this.loadUsers();
      },
      error: (error) => {
        console.error('User status update error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to update user status.';
      }
    });
  }

  resetForm(): void {
    this.fullName = '';
    this.email = '';
    this.password = '';
    this.role = 'Staff';
    this.isActive = true;
    this.selectedUserId = null;
    this.errorMessage = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.resetForm();
  }

  get filteredUsers(): User[] {
    const search = this.searchText.toLowerCase().trim();

    if (!search) {
      return this.users;
    }

    return this.users.filter(user =>
      user.fullName.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      user.role.toLowerCase().includes(search)
    );
  }

  get activeUsers(): number {
    return this.users.filter(user => user.isActive).length;
  }

  get adminUsers(): number {
    return this.users.filter(user => user.role === 'Admin').length;
  }

  get staffUsers(): number {
    return this.users.filter(user => user.role === 'Staff').length;
  }
}
