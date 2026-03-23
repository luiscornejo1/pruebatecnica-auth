import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SessionTimeoutDialogComponent } from './components/session-timeout-dialog/session-timeout-dialog.component';
import { SessionExpiredAlertComponent } from './components/session-expired-alert/session-expired-alert.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SessionTimeoutDialogComponent, SessionExpiredAlertComponent],
  template: `
    <app-session-timeout-dialog></app-session-timeout-dialog>
    <app-session-expired-alert></app-session-expired-alert>
    <router-outlet></router-outlet>
  `,
  styles: []
})
export class App {}
