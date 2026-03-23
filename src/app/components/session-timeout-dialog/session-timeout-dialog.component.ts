import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { InactivityService } from '../../services/inactivity.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-session-timeout-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './session-timeout-dialog.component.html',
  styleUrls: ['./session-timeout-dialog.component.css']
})
export class SessionTimeoutDialogComponent implements OnInit, OnDestroy {
  isVisible = false;
  isSessionExpired = false;
  timeRemaining = 10; // 10 segundos para prueba rápida
  private timer: any;
  private warningSubscription: Subscription | null = null;
  private logoutSubscription: Subscription | null = null;

  constructor(
    private inactivityService: InactivityService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('[SessionTimeoutDialog] Inicializado');
    
    // Escuchar advertencia de inactividad
    this.warningSubscription = this.inactivityService.getInactivityWarning().subscribe(() => {
      console.log('[SessionTimeoutDialog] Recibida advertencia de inactividad');
      this.showDialog();
    });

    // Escuchar logout automático (como fallback)
    this.logoutSubscription = this.inactivityService.getInactivityLogout().subscribe(() => {
      console.log('[SessionTimeoutDialog] Recibido logout automático del service');
      if (!this.isVisible) {
        // Si el diálogo no estaba visible, logout inmediatamente
        this.performLogout();
      }
    });
  }

  showDialog(): void {
    console.log('[SessionTimeoutDialog] Mostrando diálogo');
    
    // Verificar si el usuario está autenticado
    if (!this.authService.isLoggedIn()) {
      console.log('[SessionTimeoutDialog] Usuario no autenticado, no mostrando diálogo');
      this.inactivityService.stopInactivityTimer();
      return;
    }
    
    // Limpiar timer anterior si existe
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    
    // IMPORTANTE: Detener los timers del service para evitar conflictos
    this.inactivityService.stopInactivityTimer();
    
    this.isVisible = true;
    this.isSessionExpired = false;
    this.timeRemaining = 10; // 10 segundos para prueba rápida
    
    console.log('[SessionTimeoutDialog] Iniciando countdown');
    this.cdr.detectChanges();
    this.startCountdown();
  }

  private startCountdown(): void {
    console.log('[SessionTimeoutDialog] Countdown iniciado, timeRemaining:', this.timeRemaining);
    
    // Simple countdown: decrementa cada 1 segundo
    this.timer = setInterval(() => {
      this.timeRemaining--;
      console.log('[SessionTimeoutDialog] timeRemaining:', this.timeRemaining);
      
      // Forzar detección de cambios para actualizar vistas
      this.cdr.detectChanges();
      
      if (this.timeRemaining <= 0) {
        clearInterval(this.timer);
        console.log('[SessionTimeoutDialog] Countdown finalizado, mostrando sesión expirada');
        // En lugar de logout inmediato, mostrar diálogo de expiración
        this.showSessionExpiredDialog();
      }
    }, 1000); // Actualizar cada 1 segundo exacto
  }

  private showSessionExpiredDialog(): void {
    console.log('[SessionTimeoutDialog] Mostrando diálogo de sesión expirada');
    
    // Mostrar diálogo de sesión expirada
    this.isSessionExpired = true;
    this.cdr.detectChanges();
    
    // Esperar 3 segundos y luego hacer logout automático
    setTimeout(() => {
      console.log('[SessionTimeoutDialog] Auto-logout después de sesión expirada');
      this.performLogout();
    }, 3000);
  }

  extendSession(): void {
    console.log('[SessionTimeoutDialog] Extendiendo sesión');
    
    // Detener el contador local
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    
    // Ocultar diálogo
    this.isVisible = false;
    this.isSessionExpired = false;
    this.cdr.detectChanges();
    
    // Reiniciar los timers del service para continuar monitoreando inactividad
    this.inactivityService.extendSession();
  }

  performLogout(): void {
    console.log('[SessionTimeoutDialog] Ejecutando logout');
    
    // Detener el contador
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    
    // Resetear estados
    this.isVisible = false;
    this.isSessionExpired = false;
    
    // Detener el servicio
    this.inactivityService.stopInactivityTimer();
    
    // Cerrar sesión
    this.authService.logout().subscribe({
      next: () => {
        console.log('[SessionTimeoutDialog] Logout exitoso');
        // Guardar mensaje en SessionStorage para mostrar en login
        sessionStorage.setItem('sessionExpired', 'true');
        this.router.navigate(['/user-management']);
      },
      error: (error) => {
        console.error('[SessionTimeoutDialog] Error en logout:', error);
        sessionStorage.setItem('sessionExpired', 'true');
        this.router.navigate(['/user-management']);
      }
    });
  }

  getFormattedTime(): string {
    const minutes = Math.floor(this.timeRemaining / 60);
    const seconds = this.timeRemaining % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  ngOnDestroy(): void {
    console.log('[SessionTimeoutDialog] Destruido');
    
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    
    if (this.warningSubscription) {
      this.warningSubscription.unsubscribe();
    }
    
    if (this.logoutSubscription) {
      this.logoutSubscription.unsubscribe();
    }
  }
}
