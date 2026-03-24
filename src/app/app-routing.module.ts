import { Routes } from '@angular/router';
import { GuestDashboardComponent } from './guestdashboard/guestdashboard.component';

export const routes: Routes = [
  { path: '', redirectTo: 'guest-dashboard', pathMatch: 'full' },
  { path: 'guest-dashboard', component: GuestDashboardComponent }
];
