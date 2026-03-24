import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css'],
})
export class AdminComponent implements OnInit {
  sidebarOpen = true;
  activeMenu = 'dashboard';
  currentUser = 'Admin User';

  menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', route: '/admin/dashboard' },
    { id: 'users', label: 'User Management', icon: '👥', route: '/admin/users' },
    { id: 'warehouses', label: 'Warehouses', icon: '🏭', route: '/admin/warehouses' },
    { id: 'items', label: 'Items', icon: '📦', route: '/admin/items' },
    { id: 'settings', label: 'Settings', icon: '⚙️', route: '/admin/settings' },
  ];

  constructor(private router: Router, private authService: AuthService) {}

  ngOnInit(): void {
    this.setActiveMenuFromRoute();
    // Load current user name
    const user = this.authService.getCurrentUserSync();
    if (user) {
      this.currentUser = user.full_name || user.username || 'User';
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  selectMenu(menuId: string): void {
    this.activeMenu = menuId;
  }

  setActiveMenuFromRoute(): void {
    const currentRoute = this.router.url.split('/').pop();
    const menuItem = this.menuItems.find(item => item.id === currentRoute);
    if (menuItem) {
      this.activeMenu = menuItem.id;
    } else {
      // If dashboard is loaded, set it as active
      if (this.router.url.includes('/admin/dashboard') || this.router.url === '/admin') {
        this.activeMenu = 'dashboard';
      }
    }
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error('Logout error:', err);
        // Even on error, navigate to login
        this.router.navigate(['/login']);
      }
    });
  }

  get activeMenuLabel(): string {
    return this.menuItems.find(m => m.id === this.activeMenu)?.label || 'Dashboard';
  }
}
