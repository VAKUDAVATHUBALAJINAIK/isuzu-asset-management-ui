
import { CommonModule, Location } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface DisposalAsset {
  id: number;
  assetId: string;
  name: string;
  category: string;
  condition: string;
  image: string;
}

interface DisposalRecord {
  id: number;
  disposalNo: string;
  disposalDate: string;
  assetId: string;
  assetName: string;
  category: string;
  condition: string;
  method: string;
  reason: string;
  value: number;
  approvedBy: string;
  status: string;
  remarks: string;
}

@Component({
  selector: 'app-asset-disposal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asset-disposal.html',
  styleUrl: './asset-disposal.scss'
})
export class AssetDisposal {

  // Make Math available inside the Angular HTML template
  readonly Math = Math;

  searchText = '';
  pageNumber = 1;
  pageSize = 5;

  showForm = false;
  isEditMode = false;
  editingId: number | null = null;

  assetSearch = '';
  selectedAssetId: number | null = null;

  disposalForm = this.getEmptyForm();

  assets: DisposalAsset[] = [
    {
      id: 1,
      assetId: 'AST-0069',
      name: 'Lenovo Laptop',
      category: 'Laptop',
      condition: 'Poor',
      image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500'
    },
    {
      id: 2,
      assetId: 'AST-0070',
      name: 'Bit Coin Device',
      category: 'Equipment',
      condition: 'Damaged',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500'
    },
    {
      id: 3,
      assetId: 'AST-0072',
      name: 'Office Keyboard',
      category: 'Accessories',
      condition: 'Poor',
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500'
    },
    {
      id: 4,
      assetId: 'AST-0074',
      name: 'Dell Laptop',
      category: 'Laptop',
      condition: 'Fair',
      image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500'
    },
    {
      id: 5,
      assetId: 'AST-0075',
      name: 'HP Keyboard',
      category: 'Accessories',
      condition: 'Damaged',
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500'
    }
  ];

  records: DisposalRecord[] = [
    {
      id: 1,
      disposalNo: 'DSP0003',
      disposalDate: '2026-11-20',
      assetId: 'AST-0069',
      assetName: 'Lenovo Laptop',
      category: 'Laptop',
      condition: 'Poor',
      method: 'Scrap',
      reason: 'Beyond Repair',
      value: 1500,
      approvedBy: 'Admin',
      status: 'Completed',
      remarks: 'Old laptop disposed'
    },
    {
      id: 2,
      disposalNo: 'DSP0002',
      disposalDate: '2026-11-18',
      assetId: 'AST-0070',
      assetName: 'Bit Coin Device',
      category: 'Equipment',
      condition: 'Damaged',
      method: 'Auction',
      reason: 'Damaged',
      value: 5000,
      approvedBy: 'Admin',
      status: 'Approved',
      remarks: 'Approved for auction'
    },
    {
      id: 3,
      disposalNo: 'DSP0001',
      disposalDate: '2026-11-15',
      assetId: 'AST-0072',
      assetName: 'Office Keyboard',
      category: 'Accessories',
      condition: 'Poor',
      method: 'Scrap',
      reason: 'Obsolete',
      value: 200,
      approvedBy: 'Admin',
      status: 'Pending',
      remarks: 'Awaiting approval'
    }
  ];

  constructor(private location: Location) {}

  private getEmptyForm() {
    return {
      disposalNo: '',
      disposalDate: new Date().toISOString().slice(0, 10),
      assetId: '',
      assetName: '',
      category: '',
      condition: '',
      method: 'Scrap',
      reason: '',
      value: 0,
      approvedBy: 'Admin',
      status: 'Pending',
      remarks: ''
    };
  }

  get filteredRecords(): DisposalRecord[] {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.records;
    }

    return this.records.filter(record =>
      [
        record.disposalNo,
        record.disposalDate,
        record.assetId,
        record.assetName,
        record.category,
        record.condition,
        record.method,
        record.reason,
        record.status
      ].some(value => String(value).toLowerCase().includes(search))
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredRecords.length / this.pageSize));
  }

  get paginatedRecords(): DisposalRecord[] {
    const start = (this.pageNumber - 1) * this.pageSize;
    return this.filteredRecords.slice(start, start + this.pageSize);
  }

  get totalDisposalValue(): number {
    return this.records.reduce(
      (total, record) => total + Number(record.value || 0),
      0
    );
  }

  get pendingCount(): number {
    return this.records.filter(record => record.status === 'Pending').length;
  }

  get completedCount(): number {
    return this.records.filter(record => record.status === 'Completed').length;
  }

  get filteredAssets(): DisposalAsset[] {
    const search = this.assetSearch.trim().toLowerCase();

    return this.assets.filter(asset => {
      const alreadyDisposed = this.records.some(record =>
        record.assetId === asset.assetId && record.status === 'Completed'
      );

      const matchesSearch =
        !search ||
        asset.assetId.toLowerCase().includes(search) ||
        asset.name.toLowerCase().includes(search) ||
        asset.category.toLowerCase().includes(search);

      return !alreadyDisposed && matchesSearch;
    });
  }

  openNewForm(): void {
    this.isEditMode = false;
    this.editingId = null;
    this.disposalForm = this.getEmptyForm();
    this.disposalForm.disposalNo = this.generateDisposalNo();
    this.selectedAssetId = null;
    this.assetSearch = '';
    this.showForm = true;
  }

  editRecord(record: DisposalRecord): void {
    if (record.status === 'Completed') {
      alert('Completed disposal records cannot be edited.');
      return;
    }

    this.isEditMode = true;
    this.editingId = record.id;

    this.disposalForm = {
      disposalNo: record.disposalNo,
      disposalDate: record.disposalDate,
      assetId: record.assetId,
      assetName: record.assetName,
      category: record.category,
      condition: record.condition,
      method: record.method,
      reason: record.reason,
      value: record.value,
      approvedBy: record.approvedBy,
      status: record.status,
      remarks: record.remarks
    };

    this.selectedAssetId =
      this.assets.find(asset => asset.assetId === record.assetId)?.id ?? null;

    this.assetSearch = '';
    this.showForm = true;
  }

  deleteRecord(record: DisposalRecord): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${record.disposalNo}?`
    );

    if (!confirmed) {
      return;
    }

    this.records = this.records.filter(item => item.id !== record.id);
    this.pageNumber = Math.min(this.pageNumber, this.totalPages);
  }

  selectAsset(asset: DisposalAsset): void {
    this.selectedAssetId = asset.id;
    this.disposalForm.assetId = asset.assetId;
    this.disposalForm.assetName = asset.name;
    this.disposalForm.category = asset.category;
    this.disposalForm.condition = asset.condition;
  }

  saveDisposal(): void {
    if (
      !this.disposalForm.disposalDate ||
      !this.disposalForm.assetId ||
      !this.disposalForm.method ||
      !this.disposalForm.reason.trim() ||
      !this.disposalForm.approvedBy.trim()
    ) {
      alert('Please fill in all required fields and select an asset.');
      return;
    }

    if (this.disposalForm.value < 0) {
      alert('Disposal value cannot be negative.');
      return;
    }

    if (this.isEditMode && this.editingId !== null) {
      const index = this.records.findIndex(
        record => record.id === this.editingId
      );

      if (index !== -1) {
        this.records[index] = {
          ...this.records[index],
          ...this.disposalForm
        };
      }
    } else {
      const newRecord: DisposalRecord = {
        id: Math.max(0, ...this.records.map(record => record.id)) + 1,
        ...this.disposalForm
      };

      this.records = [newRecord, ...this.records];
    }

    this.closeForm();
    this.pageNumber = 1;
  }

  closeForm(): void {
    this.showForm = false;
    this.selectedAssetId = null;
    this.assetSearch = '';
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.pageNumber = page;
    }
  }

  onSearchChange(): void {
    this.pageNumber = 1;
  }

  exportExcel(): void {
    const headers = [
      'Disposal No',
      'Date',
      'Asset ID',
      'Asset Name',
      'Category',
      'Condition',
      'Method',
      'Reason',
      'Value',
      'Approved By',
      'Status',
      'Remarks'
    ];

    const rows = this.filteredRecords.map(record => [
      record.disposalNo,
      record.disposalDate,
      record.assetId,
      record.assetName,
      record.category,
      record.condition,
      record.method,
      record.reason,
      record.value,
      record.approvedBy,
      record.status,
      record.remarks
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'Asset_Disposal_Records.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

  exportPDF(): void {
    window.print();
  }

  goBack(): void {
    this.location.back();
  }

  private generateDisposalNo(): string {
    const highestNumber = this.records.reduce((max, record) => {
      const number = Number(record.disposalNo.replace(/\D/g, '')) || 0;
      return Math.max(max, number);
    }, 0);

    return `DSP${String(highestNumber + 1).padStart(4, '0')}`;
  }
}
