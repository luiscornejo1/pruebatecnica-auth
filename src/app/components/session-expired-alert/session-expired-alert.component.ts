import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-session-expired-alert',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './session-expired-alert.component.html',
  styleUrls: ['./session-expired-alert.component.css']
})
export class SessionExpiredAlertComponent implements OnInit {
  isVisible = false;

  ngOnInit(): void {
    // Verificar si la sesión expiró
    const sessionExpired = sessionStorage.getItem('sessionExpired');
    if (sessionExpired === 'true') {
      this.isVisible = true;
      // Limpiar el flag después de mostrar
      sessionStorage.removeItem('sessionExpired');
      
      // Auto-cerrar después de 5 segundos
      setTimeout(() => {
        this.isVisible = false;
      }, 5000);
    }
  }

  closeAlert(): void {
    this.isVisible = false;
  }
}
