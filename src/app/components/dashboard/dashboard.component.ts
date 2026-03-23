import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';
import { InactivityService } from '../../services/inactivity.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  user: User | null = null;
  loading: boolean = true;
  error: string = '';
  activeSection: string = 'profile'; // profile, documents, settings

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private inactivityService: InactivityService
  ) {}

  ngOnInit(): void {
    this.loadUserProfile();
    // Iniciar monitoreo de inactividad
    this.inactivityService.startInactivityTimer();
  }

  loadUserProfile(): void {
    this.authService.getProfile().subscribe({
      next: (user) => {
        this.user = user;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.error = 'Error al cargar el perfil. Redirigiendo...';
        this.cdr.detectChanges();
        setTimeout(() => {
          this.router.navigate(['/user-management']);
        }, 2000);
      }
    });
  }

  setActiveSection(section: string): void {
    this.activeSection = section;
  }

  logout(): void {
    this.inactivityService.stopInactivityTimer();
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/user-management']);
      },
      error: () => {
        this.router.navigate(['/user-management']);
      }
    });
  }

  getInitials(): string {
    if (this.user?.fullName) {
      return this.user.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase();
    }
    return this.user?.username?.charAt(0).toUpperCase() || 'U';
  }

  ngOnDestroy(): void {
    this.inactivityService.stopInactivityTimer();
  }
}
