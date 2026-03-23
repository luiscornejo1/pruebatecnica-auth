import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { timeout } from 'rxjs/operators';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  formData = {
    // Credenciales
    document: '',
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    fullName: '',
    // Información Personal
    firstName: '',
    firstLastName: '',
    secondLastName: '',
    documentType: 'Cédula',
    gender: '',
    nationality: '',
    dateOfBirth: '',
    // Contacto
    secondaryEmail: '',
    phone: '',
    secondaryPhone: '',
    secondaryPhoneType: '',
    // Información Laboral
    position: '',
    department: '',
    contractType: '',
    contractDate: ''
  };
  error: string = '';
  success: string = '';
  loading: boolean = false;
  registrationSuccess: boolean = false;
  firstName: string = '';

  constructor(private authService: AuthService, private router: Router, private cdr: ChangeDetectorRef) {}

  register(): void {
    if (!this.validateForm()) {
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    // Crear un objeto limpio sin campos vacíos innecesarios
    const cleanedData: any = {};
    
    // Copiar solo los campos que tienen valor
    Object.keys(this.formData).forEach(key => {
      const value = (this.formData as any)[key];
      if (value && typeof value === 'string' && value.trim() !== '') {
        cleanedData[key] = value.trim();
      } else if (value && typeof value !== 'string') {
        cleanedData[key] = value;
      }
    });

    console.log('Enviando datos de registro:', cleanedData);

    this.authService.register(cleanedData)
      .pipe(
        timeout(10000) // 10 segundos timeout
      )
      .subscribe({
        next: (response) => {
          console.log('Respuesta de registro exitosa:', response);
          // Extraer el primer nombre de fullName
          const names = this.formData.fullName.trim().split(' ');
          this.firstName = names[0];
          
          this.success = 'Registro exitoso';
          this.registrationSuccess = true;
          this.loading = false;
          
          // Forzar detección de cambios
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error completo de registro:', error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          
          if (error.name === 'TimeoutError') {
            this.error = 'La solicitud tardó demasiado. Por favor, verifica que el servidor esté funcionando.';
          } else if (error.error?.message) {
            this.error = error.error.message;
          } else if (error.statusText) {
            this.error = `Error: ${error.statusText}. Por favor, intenta de nuevo.`;
          } else {
            this.error = error.message || 'Error al registrarse. Por favor, intenta de nuevo.';
          }
          this.loading = false;
          
          // Forzar detección de cambios
          this.cdr.detectChanges();
        }
      });
  }

  goToLogin(): void {
    this.router.navigate(['/user-management']);
  }

  validateForm(): boolean {
    if (!this.formData.document || !this.formData.username || !this.formData.password || !this.formData.email || !this.formData.fullName) {
      this.error = 'Todos los campos son requeridos';
      return false;
    }

    if (this.formData.password !== this.formData.confirmPassword) {
      this.error = 'Las contraseñas no coinciden';
      return false;
    }

    if (this.formData.password.length < 6) {
      this.error = 'La contraseña debe tener al menos 6 caracteres';
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.formData.email)) {
      this.error = 'Email inválido';
      return false;
    }

    return true;
  }
}
