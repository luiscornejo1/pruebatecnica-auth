import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent implements OnInit {
  username: string = '';
  password: string = '';
  loading: boolean = false;
  error: string = '';
  showPassword: boolean = false;
  documentType: 'DNI' | 'CE' = 'DNI';
  intentosRestantes: number = 4;
  accountBlocked: boolean = false;
  blockedMessage: string = '';
  tiempoRestante: number = 0;
  bloqueadoTemporalmente: boolean = false;
  credentialsInvalid: boolean = false; // Nuevo: para marcar campos en rojo
  private timerInterval: any;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Verifica si ya está autenticado
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  login(): void {
    if (!this.username.trim() || !this.password.trim()) {
      this.error = 'Por favor, completa todos los campos';
      this.credentialsInvalid = true;
      return;
    }

    this.loading = true;
    this.error = '';
    this.credentialsInvalid = false;
    this.accountBlocked = false;

    this.authService.login({
      username: this.username,
      password: this.password
    }).subscribe(
      (response: any) => {
        this.loading = false;
        this.credentialsInvalid = false;
        // Redirigir al dashboard
        this.router.navigate(['/dashboard']);
      },
      (error: any) => {
        this.loading = false;
        const errorData = error.error;

        // Verificar si la cuenta está bloqueada temporalmente
        if (errorData?.accountBlocked && errorData?.bloqueadoTemporalmente) {
          this.accountBlocked = true;
          this.bloqueadoTemporalmente = true;
          this.tiempoRestante = Math.ceil(errorData?.tiempoRestante) || 30;
          this.blockedMessage = errorData?.message || 'Cuenta bloqueada temporalmente por seguridad';
          this.error = '';
          this.credentialsInvalid = false;
          
          // Iniciar temporizador para actualizar el tiempo restante
          this.iniciarTemporizador();
        } 
        // Verificar si la cuenta está bloqueada permanentemente
        else if (errorData?.accountBlocked) {
          this.accountBlocked = true;
          this.bloqueadoTemporalmente = false;
          this.blockedMessage = errorData?.message || 'Cuenta bloqueada por seguridad';
          this.error = '';
          this.credentialsInvalid = false;
        } 
        else {
          // Error de credenciales
          this.accountBlocked = false;
          this.credentialsInvalid = true;
          
          // Mensaje simples para credenciales incorrectas
          if (errorData?.message?.includes('no existe')) {
            this.error = 'Usuario o contraseña no coinciden';
          } else if (errorData?.message?.includes('Contraseña')) {
            this.error = 'Credenciales no coinciden';
          } else {
            this.error = 'Credenciales no coinciden';
          }
          
          // Mostrar intentos restantes si están disponibles
          if (errorData?.intentosRestantes !== undefined) {
            this.intentosRestantes = errorData.intentosRestantes;
            this.error = `Credenciales no coinciden (${errorData.intentosRestantes} intentos restantes)`;
          }
        }

        // Limpiar contraseña por seguridad
        this.password = '';
        this.cdr.detectChanges();
      }
    );
  }

  private iniciarTemporizador(): void {
    // Limpiar temporizador anterior si existe
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    // Actualizar cada 1 segundo
    this.timerInterval = setInterval(() => {
      this.tiempoRestante--;
      this.cdr.detectChanges();

      // Si llegó a 0, permitir reintentar
      if (this.tiempoRestante <= 0) {
        clearInterval(this.timerInterval);
        this.accountBlocked = false;
        this.bloqueadoTemporalmente = false;
        this.username = '';
        this.error = '✅ Cuenta desbloqueada. Intenta nuevamente.';
        this.tiempoRestante = 0;
        this.cdr.detectChanges();
      }
    }, 1000);
  }

  handleKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !this.loading && !this.accountBlocked) {
      this.login();
    }
  }

  ngOnDestroy(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }
}
