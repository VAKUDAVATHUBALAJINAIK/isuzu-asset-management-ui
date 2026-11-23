import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Sidebar } from '../sidebar/sidebar/sidebar';
import { Header } from '../header/header';
import { SummaryCards } from './summary-cards/summary-cards';
import { QuickActions } from '../quick-actions/quick-actions';
import { Charts } from '../charts/charts';
import { RecentAssets } from '../recent-assets/recent-assets';

@Component({
  selector: 'app-dashboard',
  standalone: true,

  imports: [
    CommonModule,
    Sidebar,
    Header,
    SummaryCards,
    QuickActions,
    Charts,
    RecentAssets
  ],

  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {

  // Mobile sidebar open / close
  isMobileMenuOpen = false;

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

}