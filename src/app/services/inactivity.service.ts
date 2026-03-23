import { Injectable, NgZone, ChangeDetectorRef } from '@angular/core';
import { Subject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InactivityService {
  private inactivityTimeout: any;
  private warningTimeout: any;
  private inactivityWarning$ = new Subject<void>();
  private inactivityLogout$ = new Subject<void>();
  
  /** Tiempo de inactividad antes de mostrar advertencia: 20 segundos para prueba rápida */
  private readonly WARNING_TIME = 20 * 1000;
  
  /** Tiempo de inactividad antes de logout: 30 segundos para prueba rápida */
  private readonly INACTIVITY_TIME = 30 * 1000;
  
  private isMonitoring = false;
  private lastActivityTime = Date.now();

  constructor(private ngZone: NgZone) {
    this.setupActivityListeners();
  }

  private setupActivityListeners(): void {
    // Usar runOutsideAngular para mejorar rendimiento
    this.ngZone.runOutsideAngular(() => {
      const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click', 'mousemove'];
      
      events.forEach(event => {
        document.addEventListener(event, () => {
          // Solo resetear si estamos monitoreando
          if (this.isMonitoring) {
            this.lastActivityTime = Date.now();
            this.resetInactivityTimer();
          }
        });
      });
    });
  }

  startInactivityTimer(): void {
    this.isMonitoring = true;
    this.lastActivityTime = Date.now();
    this.resetInactivityTimer();
    console.log('[InactivityService] Timer iniciado');
  }

  resetInactivityTimer(): void {
    if (!this.isMonitoring) {
      return;
    }

    // Limpiar timers anteriores
    if (this.inactivityTimeout) {
      clearTimeout(this.inactivityTimeout);
      this.inactivityTimeout = null;
    }
    if (this.warningTimeout) {
      clearTimeout(this.warningTimeout);
      this.warningTimeout = null;
    }

    // Timer para mostrar advertencia
    this.warningTimeout = setTimeout(() => {
      if (this.isMonitoring) {
        console.log('[InactivityService] Emitiendo advertencia de inactividad');
        this.ngZone.run(() => {
          this.inactivityWarning$.next();
        });
      }
    }, this.WARNING_TIME);

    // Timer para logout automático
    this.inactivityTimeout = setTimeout(() => {
      if (this.isMonitoring) {
        console.log('[InactivityService] Emitiendo logout automático');
        this.ngZone.run(() => {
          this.inactivityLogout$.next();
        });
      }
    }, this.INACTIVITY_TIME);
  }

  stopInactivityTimer(): void {
    this.isMonitoring = false;
    
    if (this.inactivityTimeout) {
      clearTimeout(this.inactivityTimeout);
      this.inactivityTimeout = null;
    }
    if (this.warningTimeout) {
      clearTimeout(this.warningTimeout);
      this.warningTimeout = null;
    }
    
    console.log('[InactivityService] Timer detenido');
  }

  extendSession(): void {
    this.lastActivityTime = Date.now();
    this.resetInactivityTimer();
    console.log('[InactivityService] Sesión extendida');
  }

  getInactivityWarning(): Observable<void> {
    return this.inactivityWarning$.asObservable();
  }

  getInactivityLogout(): Observable<void> {
    return this.inactivityLogout$.asObservable();
  }
}
