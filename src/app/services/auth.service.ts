import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { DOCUMENT } from '@angular/common';
import { Inject, Optional } from '@angular/core';

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  // Información Personal
  firstName?: string;
  firstLastName?: string;
  secondLastName?: string;
  documentType?: string;
  document: string;
  gender?: string;
  nationality?: string;
  dateOfBirth?: string;
  // Contacto
  secondaryEmail?: string;
  phone?: string;
  secondaryPhone?: string;
  secondaryPhoneType?: string;
  // Información Laboral
  position?: string;
  department?: string;
  contractType?: string;
  contractDate?: string;
  // Otros
  photoUrl?: string;
  bio?: string;
  isActive: boolean;
  createdAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  document: string;
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
  fullName: string;
  // Información Personal
  firstName?: string;
  firstLastName?: string;
  secondLastName?: string;
  documentType?: string;
  gender?: string;
  nationality?: string;
  dateOfBirth?: string; // Enviado como string ISO
  // Contacto
  secondaryEmail?: string;
  phone?: string;
  secondaryPhone?: string;
  secondaryPhoneType?: string;
  // Información Laboral
  position?: string;
  department?: string;
  contractType?: string;
  contractDate?: string; // Enviado como string ISO
}

export interface AuthResponse {
  message: string;
  user?: User;
  userId?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5038/api/auth';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private isLocalStorageSupported = false;

  constructor(
    private http: HttpClient,
    @Optional() @Inject(DOCUMENT) private document: Document
  ) {
    this.isLocalStorageSupported = typeof localStorage !== 'undefined';
    this.loadCurrentUser();
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data, { withCredentials: true });
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data, { withCredentials: true }).pipe(
      tap(response => {
        if (response.user) {
          this.currentUserSubject.next(response.user);
          if (this.isLocalStorageSupported) {
            localStorage.setItem('currentUser', JSON.stringify(response.user));
          }
        }
      }),
      catchError(error => {
        console.error('Login error:', error);
        throw error;
      })
    );
  }

  logout(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/logout`, {}, { withCredentials: true }).pipe(
      tap(() => {
        this.currentUserSubject.next(null);
        if (this.isLocalStorageSupported) {
          localStorage.removeItem('currentUser');
        }
      })
    );
  }

  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/profile`, { withCredentials: true }).pipe(
      tap(user => {
        this.currentUserSubject.next(user);
        if (this.isLocalStorageSupported) {
          localStorage.setItem('currentUser', JSON.stringify(user));
        }
      })
    );
  }

  updateProfile(data: Partial<User>): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/profile`, data, { withCredentials: true }).pipe(
      tap(() => {
        this.getProfile().subscribe();
      })
    );
  }

  activateAccount(username: string, token: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/activate-account`, 
      { username, token }, 
      { withCredentials: true }
    );
  }

  isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  private loadCurrentUser(): void {
    if (this.isLocalStorageSupported) {
      const user = localStorage.getItem('currentUser');
      if (user) {
        this.currentUserSubject.next(JSON.parse(user));
      }
    }
  }
}
