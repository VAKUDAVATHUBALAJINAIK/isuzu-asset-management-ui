
import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnDestroy
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  Router,
  RouterModule,
  NavigationEnd
} from '@angular/router';

import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar implements OnDestroy {

  @Input() mobileOpen = false;

  @Output() closeMobileMenu = new EventEmitter<void>();

  isAssetMenuOpen = false;

  private routerSubscription!: Subscription;

  constructor(private router: Router) {

    // Automatically open Asset submenu
    // when an Asset page is active
    this.isAssetMenuOpen = this.isAssetRouteActive();

    // Listen for route changes
    this.routerSubscription = this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {

        if (this.isAssetRouteActive()) {
          this.isAssetMenuOpen = true;
        }

      });
  }

  // Debug Asset Entry navigation
  debugAssetEntry(): void {
    console.log('Asset Entry clicked');
  }

  // Open / close Asset submenu
  toggleAssetMenu(): void {
    this.isAssetMenuOpen = !this.isAssetMenuOpen;
  }

  // Check whether current route belongs to Asset module
  isAssetRouteActive(): boolean {
    return this.router.url.startsWith('/asset/');
  }

  // Close mobile sidebar after navigation
  onNavigationSelected(): void {
    this.closeMobileMenu.emit();
  }

  // Unsubscribe when component is destroyed
  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }

}
