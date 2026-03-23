import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-account-activation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './account-activation.component.html',
  styleUrls: ['./account-activation.component.css']
})
export class AccountActivationComponent implements OnInit {
  loading: boolean = true;
  activationSuccess: boolean = false;
  activationError: boolean = false;
  errorMessage: string = '';
  userName: string = '';
  userEmail: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Obtener parámetros de la URL
    this.route.queryParams.subscribe(params => {
      const username = params['username'];
      const token = params['token'];

      if (!username || !token) {
        this.activationError = true;
        this.errorMessage = 'Parámetros de activación inválidos';
        this.loading = false;
        return;
      }

      // Intentar activar la cuenta
      this.authService.activateAccount(username, token).subscribe(
        (response: any) => {
          this.loading = false;
          this.activationSuccess = true;
          this.userName = response.user?.firstName || response.user?.username || 'Usuario';
          this.userEmail = response.user?.email || '';
        },
        (error: any) => {
          this.loading = false;
          this.activationError = true;
          this.errorMessage = error.error?.message || 'Error al activar la cuenta';
        }
      );
    });
  }

  goToLogin(): void {
    this.router.navigate(['/user-management']);
  }
}
