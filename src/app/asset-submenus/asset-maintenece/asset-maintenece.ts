
import { CommonModule, Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface MaintenanceAsset {
  id: number;
  assetId: string;
  name: string;
  brand: string;
  category: string;
  condition: string;
  image: string;
}

interface Vendor {
  id: string;
  name: string;
}

interface MaintenanceRecord {
  id: number;
  maintenanceNo: string;
  date: string;
  assetId: string;
  assetName: string;
  vendorId: string;
  vendorName: string;
  type: string;
  cost: number;
  nextServiceDate: string;
  status: string;
}

@Component({
  selector: 'app-asset-maintenece',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asset-maintenece.html',
  styleUrl: './asset-maintenece.scss'
})
export class AssetMaintenece implements OnInit {

  constructor(private location: Location) {}

  ngOnInit(): void {
    this.updatePagination();
  }

  // ==========================================
  // PAGE STATE
  // ==========================================

  showForm = false;
  isEditMode = false;

  searchText = '';
  assetSearchText = '';

  pageNumber = 1;
  pageSize = 10;

  // ==========================================
  // DROPDOWN DATA
  // ==========================================

  vendors: Vendor[] = [
    { id: 'VEN0001', name: 'ABC Technologies' },
    { id: 'VEN0002', name: 'Smart Solutions' },
    { id: 'VEN0003', name: 'Dell Service Center' },
    { id: 'VEN0004', name: 'HP Service Center' }
  ];

  maintenanceTypes: string[] = [
    'Preventive',
    'Corrective'
  ];

  maintenanceStatuses: string[] = [
    'Open',
    'In Progress',
    'Completed'
  ];

  // ==========================================
  // ASSET DATA
  // Replace with Asset API data later
  // ==========================================

  assets: MaintenanceAsset[] = [
    {
      id: 1,
      assetId: 'AST0001',
      name: 'Dell Latitude 5440 Laptop',
      brand: 'Dell',
      category: 'Laptop',
      condition: 'New',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400'
    },
    {
      id: 2,
      assetId: 'AST0002',
      name: 'Epson EB-E01 XGA Projector',
      brand: 'Epson',
      category: 'Projector',
      condition: 'Good',
      image: 'https://images.unsplash.com/photo-1535016120720-40c646be5580?w=400'
    },
    {
      id: 3,
      assetId: 'AST0003',
      name: 'Sony WH-1000XM Headphones',
      brand: 'Sony',
      category: 'Accessories',
      condition: 'Good',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'
    },
    {
      id: 4,
      assetId: 'AST0004',
      name: 'Logitech MX Master Mouse',
      brand: 'Logitech',
      category: 'Accessories',
      condition: 'New',
      image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400'
    },
    {
      id: 5,
      assetId: 'AST0005',
      name: 'APC 3KVA Online UPS',
      brand: 'APC',
      category: 'UPS',
      condition: 'Good',
      image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=400'
    },
    {
      id: 6,
      assetId: 'AST0006',
      name: 'Fortinet FortiGate Firewall',
      brand: 'Fortinet',
      category: 'Networking',
      condition: 'Good',
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400'
    },
    {
      id: 7,
      assetId: 'AST0007',
      name: 'Cisco Catalyst 24-Port Switch',
      brand: 'Cisco',
      category: 'Networking',
      condition: 'Good',
      image: 'https://images.unsplash.com/photo-1551703599-6b3e8379aa8b?w=400'
    },
    {
      id: 8,
      assetId: 'AST0008',
      name: 'Apple iPhone 15 Pro',
      brand: 'Apple',
      category: 'Mobile',
      condition: 'New',
      image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400'
    },
    {
      id: 9,
      assetId: 'AST0009',
      name: 'Modular Workstation Desk',
      brand: 'Office Furniture',
      category: 'Furniture',
      condition: 'Good',
      image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=400'
    },
    {
      id: 10,
      assetId: 'AST0010',
      name: 'Conference Table',
      brand: 'Office Furniture',
      category: 'Furniture',
      condition: 'Good',
      image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=400'
    },
    {
      id: 11,
      assetId: 'AST0011',
      name: 'Samsung Galaxy Smartphone',
      brand: 'Samsung',
      category: 'Mobile',
      condition: 'New',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400'
    },
    {
      id: 12,
      assetId: 'AST0012',
      name: 'HP LaserJet Pro Printer',
      brand: 'HP',
      category: 'Printer',
      condition: 'Good',
      image: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=400'
    }
  ];

  // ==========================================
  // MAINTENANCE RECORDS
  // ==========================================

  maintenanceRecords: MaintenanceRecord[] = [
    {
      id: 3,
      maintenanceNo: 'MNT0003',
      date: '2026-08-09',
      assetId: 'AST0009',
      assetName: 'Modular Workstation Desk',
      vendorId: 'VEN0002',
      vendorName: 'Smart Solutions',
      type: 'Corrective',
      cost: 1200,
      nextServiceDate: '2026-08-20',
      status: 'Open'
    },
    {
      id: 2,
      maintenanceNo: 'MNT0002',
      date: '2026-08-08',
      assetId: 'AST0001',
      assetName: 'Dell Latitude 5440 Laptop',
      vendorId: 'VEN0001',
      vendorName: 'ABC Technologies',
      type: 'Preventive',
      cost: 4500,
      nextServiceDate: '2026-08-27',
      status: 'In Progress'
    },
    {
      id: 1,
      maintenanceNo: 'MNT0001',
      date: '2026-08-07',
      assetId: 'AST0018',
      assetName: 'Toyota Innova Crysta (Company Car)',
      vendorId: 'VEN0001',
      vendorName: 'ABC Technologies',
      type: 'Preventive',
      cost: 12000,
      nextServiceDate: '2026-08-28',
      status: 'In Progress'
    }
  ];

  // ==========================================
  // FORM MODEL
  // ==========================================

  form = {
    id: 0,
    maintenanceNo: '',
    date: this.getTodayDate(),
    assetId: '',
    vendorId: '',
    type: 'Preventive',
    cost: 0,
    nextServiceDate: '',
    status: 'Open'
  };

  // ==========================================
  // FILTERED DATA
  // ==========================================

  get filteredAssets(): MaintenanceAsset[] {
    const search = this.assetSearchText.trim().toLowerCase();

    if (!search) {
      return this.assets;
    }

    return this.assets.filter(asset =>
      asset.name.toLowerCase().includes(search) ||
      asset.assetId.toLowerCase().includes(search) ||
      asset.brand.toLowerCase().includes(search) ||
      asset.category.toLowerCase().includes(search)
    );
  }

  get filteredRecords(): MaintenanceRecord[] {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.maintenanceRecords;
    }

    return this.maintenanceRecords.filter(record =>
      record.maintenanceNo.toLowerCase().includes(search) ||
      record.assetId.toLowerCase().includes(search) ||
      record.assetName.toLowerCase().includes(search) ||
      record.vendorId.toLowerCase().includes(search) ||
      record.type.toLowerCase().includes(search) ||
      record.status.toLowerCase().includes(search)
    );
  }

  get paginatedRecords(): MaintenanceRecord[] {
    const start = (this.pageNumber - 1) * this.pageSize;

    return this.filteredRecords.slice(
      start,
      start + this.pageSize
    );
  }

  get totalPages(): number {
    return Math.max(
      1,
      Math.ceil(this.filteredRecords.length / this.pageSize)
    );
  }

  get startEntry(): number {
    return this.filteredRecords.length === 0
      ? 0
      : (this.pageNumber - 1) * this.pageSize + 1;
  }

  get endEntry(): number {
    return Math.min(
      this.pageNumber * this.pageSize,
      this.filteredRecords.length
    );
  }

  get totalCost(): number {
    return this.maintenanceRecords.reduce(
      (total, record) => total + Number(record.cost || 0),
      0
    );
  }

  // ==========================================
  // FORM ACTIONS
  // ==========================================

  openNewForm(): void {
    this.isEditMode = false;
    this.assetSearchText = '';

    this.form = {
      id: 0,
      maintenanceNo: this.generateMaintenanceNo(),
      date: this.getTodayDate(),
      assetId: '',
      vendorId: '',
      type: 'Preventive',
      cost: 0,
      nextServiceDate: '',
      status: 'Open'
    };

    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.assetSearchText = '';
  }

  saveMaintenance(): void {
    if (!this.form.assetId) {
      alert('Please select an asset.');
      return;
    }

    if (!this.form.date) {
      alert('Please select maintenance date.');
      return;
    }

    if (!this.form.type) {
      alert('Please select maintenance type.');
      return;
    }

    if (this.form.cost < 0) {
      alert('Cost cannot be negative.');
      return;
    }

    const selectedAsset = this.assets.find(
      asset => asset.assetId === this.form.assetId
    );

    if (!selectedAsset) {
      alert('Selected asset was not found.');
      return;
    }

    const selectedVendor = this.vendors.find(
      vendor => vendor.id === this.form.vendorId
    );

    const record: MaintenanceRecord = {
      id: this.isEditMode ? this.form.id : this.getNextId(),
      maintenanceNo: this.form.maintenanceNo,
      date: this.form.date,
      assetId: selectedAsset.assetId,
      assetName: selectedAsset.name,
      vendorId: selectedVendor?.id || '-',
      vendorName: selectedVendor?.name || '-',
      type: this.form.type,
      cost: Number(this.form.cost),
      nextServiceDate: this.form.nextServiceDate,
      status: this.form.status
    };

    if (this.isEditMode) {
      const index = this.maintenanceRecords.findIndex(
        item => item.id === this.form.id
      );

      if (index !== -1) {
        this.maintenanceRecords[index] = record;
      }
    } else {
      this.maintenanceRecords.unshift(record);
    }

    this.maintenanceRecords = [...this.maintenanceRecords];
    this.showForm = false;
    this.pageNumber = 1;
    this.updatePagination();
  }

  editMaintenance(record: MaintenanceRecord): void {
    this.isEditMode = true;
    this.assetSearchText = '';

    this.form = {
      id: record.id,
      maintenanceNo: record.maintenanceNo,
      date: record.date,
      assetId: record.assetId,
      vendorId: record.vendorId,
      type: record.type,
      cost: record.cost,
      nextServiceDate: record.nextServiceDate,
      status: record.status
    };

    this.showForm = true;
  }

  deleteMaintenance(record: MaintenanceRecord): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${record.maintenanceNo}?`
    );

    if (!confirmed) {
      return;
    }

    this.maintenanceRecords = this.maintenanceRecords.filter(
      item => item.id !== record.id
    );

    this.updatePagination();
  }

  // ==========================================
  // ASSET SELECTION
  // ==========================================

  selectAsset(asset: MaintenanceAsset): void {
    this.form.assetId = asset.assetId;
  }

  isAssetSelected(asset: MaintenanceAsset): boolean {
    return this.form.assetId === asset.assetId;
  }

  onAssetDropdownChange(assetId: string): void {
    this.form.assetId = assetId;
  }

  get selectedAssetName(): string {
    const asset = this.assets.find(
      item => item.assetId === this.form.assetId
    );

    return asset ? `${asset.name} (${asset.assetId})` : '';
  }

  // ==========================================
  // SEARCH AND PAGINATION
  // ==========================================

  onSearchChange(): void {
    this.pageNumber = 1;
  }

  onPageSizeChange(): void {
    this.pageNumber = 1;
    this.updatePagination();
  }

  previousPage(): void {
    if (this.pageNumber > 1) {
      this.pageNumber--;
    }
  }

  nextPage(): void {
    if (this.pageNumber < this.totalPages) {
      this.pageNumber++;
    }
  }

  updatePagination(): void {
    if (this.pageNumber > this.totalPages) {
      this.pageNumber = this.totalPages;
    }
  }

  // ==========================================
  // EXPORT
  // ==========================================

  exportExcel(): void {
    const headers = [
      'Maintenance No.',
      'Date',
      'Asset ID',
      'Asset',
      'Vendor',
      'Maintenance Type',
      'Cost',
      'Next Service Date',
      'Status'
    ];

    const rows = this.filteredRecords.map(record => [
      record.maintenanceNo,
      record.date,
      record.assetId,
      record.assetName,
      record.vendorId,
      record.type,
      record.cost,
      record.nextServiceDate,
      record.status
    ]);

    const csv = [
      headers,
      ...rows
    ].map(row =>
      row.map(value =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(',')
    ).join('\n');

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'Asset_Maintenance.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

  exportPDF(): void {
    window.print();
  }

  // ==========================================
  // HELPERS
  // ==========================================

  goBack(): void {
    this.location.back();
  }

  getTodayDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  generateMaintenanceNo(): string {
    const maxNumber = this.maintenanceRecords.reduce(
      (max, record) => {
        const number = Number(
          record.maintenanceNo.replace('MNT', '')
        );

        return Math.max(max, number || 0);
      },
      0
    );

    return `MNT${String(maxNumber + 1).padStart(4, '0')}`;
  }

  getNextId(): number {
    return this.maintenanceRecords.length
      ? Math.max(...this.maintenanceRecords.map(item => item.id)) + 1
      : 1;
  }

  formatDate(date: string): string {
    if (!date) {
      return '-';
    }

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  trackByRecordId(
    index: number,
    record: MaintenanceRecord
  ): number {
    return record.id;
  }
}
