import { Routes } from '@angular/router';

export const routes: Routes = [

  // DASHBOARD
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./dashboard/dashboard/dashboard')
        .then(m => m.Dashboard)
  },

  // ASSET ENTRY
  {
    path: 'asset/entry',
    loadComponent: () =>
      import('./asset-submenus/asset-entry/asset-entry')
        .then(m => m.AssetEntry)
  },

  // ASSET ASSIGNMENT
  {
    path: 'asset/assignment',
    loadComponent: () =>
      import('./asset-submenus/asset-assignment/asset-assignment')
        .then(m => m.AssetAssignment)
  },

  // ASSET RETURN
  {
    path: 'asset/return',
    loadComponent: () =>
      import('./asset-submenus/asset-return/asset-return')
        .then(m => m.AssetReturn)
  },

  // ASSET TRANSFER
  {
    path: 'asset/transfer',
    loadComponent: () =>
      import('./asset-submenus/asset-transfer/asset-transfer')
        .then(m => m.AssetTransfer)
  },

  // ASSET MAINTENANCE
  {
    path: 'asset/maintenance',
    loadComponent: () =>
      import('./asset-submenus/asset-maintenece/asset-maintenece')
        .then(m => m.AssetMaintenece)
  },

  // ASSET DISPOSAL
  {
    path: 'asset/disposal',
    loadComponent: () =>
      import('./asset-submenus/asset-disposal/asset-disposal')
        .then(m => m.AssetDisposal)
  },

  // EMPLOYEE
  {
    path: 'employee',
    loadComponent: () =>
      import('./employee/employee')
        .then(m => m.Employee)
  },

  // VENDOR
  {
    path: 'vendor',
    loadComponent: () =>
      import('./vendor/vendor')
        .then(m => m.Vendor)
  },

  // EXPENSE
  {
    path: 'expense',
    loadComponent: () =>
      import('./expense/expense')
        .then(m => m.Expense)
  },

  // REPORTS
  {
    path: 'reports',
    loadComponent: () =>
      import('./reports/reports')
        .then(m => m.Reports)
  },

  // DEFAULT ROUTE
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },

  // INVALID ROUTES
  {
    path: '**',
    redirectTo: 'dashboard'
  }

];