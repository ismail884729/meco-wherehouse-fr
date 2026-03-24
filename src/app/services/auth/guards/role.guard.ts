import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../auth.service';

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const expectedRoles = route.data['roles'] as string[];

    if (!expectedRoles || expectedRoles.length === 0) {
      return true;
    }

    const user = this.authService.getCurrentUserSync();

    if (!user) {
      this.router.navigate(['/login']);
      return false;
    }

    if (expectedRoles.includes(user.role)) {
      return true;
    }

    // User doesn't have required role
    this.router.navigate(['/unauthorized']);
    return false;
  }
}
