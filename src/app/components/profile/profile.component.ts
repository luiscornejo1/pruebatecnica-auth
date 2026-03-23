import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, User } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  isEditing = false;
  isLoading = true;
  editFormData: any = {};

  documentTypes = ['Cédula', 'Pasaporte', 'Licencia', 'Otro'];
  genderOptions = ['Masculino', 'Femenino', 'Otro'];
  phoneTypes = ['Casa', 'Oficina', 'Móvil', 'Otro'];
  contractTypes = ['CAS', 'Permanente', 'Temporal', 'Contratista'];

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.authService.getProfile().subscribe(
      (userData) => {
        this.user = userData;
        this.isLoading = false;
        this.editFormData = { ...userData };
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Error al cargar perfil:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
        this.router.navigate(['/user-management']);
      }
    );
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (this.isEditing && this.user) {
      this.editFormData = { ...this.user };
    }
  }

  saveProfile(): void {
    this.authService.updateProfile(this.editFormData).subscribe(
      (response) => {
        console.log('Perfil actualizado:', response);
        this.user = { ...this.user, ...this.editFormData };
        this.isEditing = false;
        this.cdr.detectChanges();
        alert('Perfil actualizado exitosamente');
      },
      (error) => {
        console.error('Error al actualizar perfil:', error);
        alert('Error al actualizar el perfil');
      }
    );
  }

  logout(): void {
    this.authService.logout().subscribe(
      () => {
        this.router.navigate(['/user-management']);
      },
      (error) => {
        console.error('Error al cerrar sesión:', error);
        this.router.navigate(['/user-management']);
      }
    );
  }

  getInitials(): string {
    if (this.user?.firstLastName && this.user?.firstLastName) {
      return (this.user.firstLastName[0] + this.user.firstLastName[0]).toUpperCase();
    }
    return this.user?.username?.charAt(0).toUpperCase() || 'U';
  }
}

