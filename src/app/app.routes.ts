import { Routes } from '@angular/router';
import { AdminComponent } from './admin/admin.component';
import { AdminDashboardComponent } from './admin/components/dashboard/dashboard.component';
import { ItemsManagementComponent } from './admin/components/items-management/items-management.component';
import { SettingsComponent } from './admin/components/settings/settings.component';
import { UserManagementComponent } from './admin/components/user-management/user-management.component';
import { WarehouseManagementComponent } from './admin/components/warehouse-management/warehouse-management.component';
import { GuestDashboardComponent } from './guestdashboard/guestdashboard.component';
import { LoginComponent } from './login/login.component';
import { AuthGuard } from './services/auth/guards/auth.guard';
import { RoleGuard } from './services/auth/guards/role.guard';
import { UnauthorizedComponent } from './unauthorized/unauthorized.component';

export const routes: Routes = [
  { path: '', redirectTo: 'guest-dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'guest-dashboard', component: GuestDashboardComponent },
  { path: 'dashboard', component: GuestDashboardComponent },
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['admin', 'warehouse_manager'] },
    children: [
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'users', component: UserManagementComponent, data: { roles: ['admin'] } },
      { path: 'warehouses', component: WarehouseManagementComponent, data: { roles: ['admin', 'warehouse_manager'] } },
      { path: 'items', component: ItemsManagementComponent, data: { roles: ['admin', 'warehouse_manager', 'store_keeper'] } },
      { path: 'settings', component: SettingsComponent, data: { roles: ['admin'] } },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: 'unauthorized', component: UnauthorizedComponent },
  { path: '**', redirectTo: 'login' }
];
