
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface TransferEmployee {
  id: number;
  code: string;
  name: string;
  department: string;
}

interface TransferAsset {
  id: number;
  assetId: string;
  name: string;
  brand: string;
  category: string;
  status: string;
  employeeId: number;
  image?: string;
}

interface AssetTransferRecord {
  id: number;
  transferNo: string;
  transferDate: string;
  assetId: number;
  assetCode: string;
  assetName: string;
  fromDepartment: string;
  toDepartment: string;
  fromEmployeeId: number;
  fromEmployee: string;
  toEmployeeId: number;
  toEmployee: string;
  newLocation: string;
  reason: string;
  transferredBy: string;
  remarks: string;
}

@Component({
  selector: 'app-asset-transfer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asset-transfer.html',
  styleUrl: './asset-transfer.scss'
})
export class AssetTransfer {

  constructor(private router: Router) {}

  // ==========================================
  // PAGE SETTINGS
  // ==========================================

  searchText = '';
  pageNumber = 1;
  pageSize = 10;

  showForm = false;
  isEditMode = false;
  editingId: number | null = null;

  // ==========================================
  // EMPLOYEE DEMO DATA
  // Replace with Employee API data later
  // ==========================================

  employees: TransferEmployee[] = [
    {
      id: 1,
      code: 'EMP001',
      name: 'Rahul Sharmasa',
      department: 'IT'
    },
    {
      id: 2,
      code: 'EMP002',
      name: 'Nigar Sultana',
      department: 'Finance'
    },
    {
      id: 3,
      code: 'EMP003',
      name: 'Karim Uddin',
      department: 'HR'
    },
    {
      id: 4,
      code: 'EMP004',
      name: 'Anisur Rahman',
      department: 'Operations'
    },
    {
      id: 5,
      code: 'EMP005',
      name: 'Fatima Begum',
      department: 'Finance'
    },
    {
      id: 12,
      code: 'EMP0012',
      name: 'Jamil Hossain',
      department: 'IT'
    }
  ];

  // ==========================================
  // ASSET DEMO DATA
  // Replace with Asset API data later
  // ==========================================

  assets: TransferAsset[] = [
    {
      id: 1,
      assetId: 'AST0020',
      name: 'Dell PowerEdge T350 Server',
      brand: 'Dell',
      category: 'Server',
      status: 'Assigned',
      employeeId: 2
    },
    {
      id: 2,
      assetId: 'AST0017',
      name: 'Sony WH-1000XM5 Headset',
      brand: 'Sony',
      category: 'Headset',
      status: 'Assigned',
      employeeId: 4
    },
    {
      id: 3,
      assetId: 'AST0019',
      name: 'Epson EB-E01 XGA Projector',
      brand: 'Epson',
      category: 'Projector',
      status: 'Assigned',
      employeeId: 4
    },
    {
      id: 4,
      assetId: 'AST0004',
      name: 'Apple MacBook Pro',
      brand: 'Apple',
      category: 'Laptop',
      status: 'Assigned',
      employeeId: 12
    },
    {
      id: 5,
      assetId: 'AST0002',
      name: 'HP EliteBook 840 G8',
      brand: 'HP',
      category: 'Laptop',
      status: 'Assigned',
      employeeId: 12
    },
    {
      id: 6,
      assetId: 'AST0074',
      name: 'Dell Laptop',
      brand: 'Dell',
      category: 'Laptop',
      status: 'Assigned',
      employeeId: 1
    }
  ];

  // ==========================================
  // MAIN TABLE DATA
  // Initial rows match your screenshot
  // ==========================================

  transfers: AssetTransferRecord[] = [
    {
      id: 3,
      transferNo: 'TRF0003',
      transferDate: '2026-08-09',
      assetId: 1,
      assetCode: 'AST0020',
      assetName: 'Dell PowerEdge T350 Server',
      fromDepartment: 'Finance',
      toDepartment: 'HR',
      fromEmployeeId: 2,
      fromEmployee: 'Nigar Sultana',
      toEmployeeId: 3,
      toEmployee: 'Karim Uddin',
      newLocation: 'HR',
      reason: 'Department Transfer',
      transferredBy: 'Admin',
      remarks: ''
    },
    {
      id: 2,
      transferNo: 'TRF0002',
      transferDate: '2026-08-08',
      assetId: 2,
      assetCode: 'AST0017',
      assetName: 'Sony WH-1000XM5 Headset',
      fromDepartment: 'Operations',
      toDepartment: 'HR',
      fromEmployeeId: 4,
      fromEmployee: 'Anisur Rahman',
      toEmployeeId: 3,
      toEmployee: 'Karim Uddin',
      newLocation: 'HR',
      reason: 'Employee Change',
      transferredBy: 'Admin',
      remarks: ''
    },
    {
      id: 1,
      transferNo: 'TRF0001',
      transferDate: '2026-08-07',
      assetId: 3,
      assetCode: 'AST0019',
      assetName: 'Epson EB-E01 XGA Projector',
      fromDepartment: 'Operations',
      toDepartment: 'Finance',
      fromEmployeeId: 4,
      fromEmployee: 'Anisur Rahman',
      toEmployeeId: 5,
      toEmployee: 'Fatima Begum',
      newLocation: 'Finance',
      reason: 'Location Relocation',
      transferredBy: 'Admin',
      remarks: ''
    }
  ];

  // ==========================================
  // FORM MODEL
  // ==========================================

  form = {
    transferDate: this.getTodayDate(),
    currentEmployeeId: 0,
    selectedAssetId: 0,
    newEmployeeId: 0,
    newDepartment: '',
    newLocation: '',
    reason: '',
    transferredBy: 'Admin',
    remarks: ''
  };

  selectedAssetIds: number[] = [];
  assetSearchText = '';

  locations: string[] = [
    'Chennai',
    'Bangalore',
    'Hyderabad',
    'Mumbai',
    'Delhi',
    'Finance',
    'HR',
    'Operations',
    'IT'
  ];

  transferReasons: string[] = [
    'Department Transfer',
    'Employee Change',
    'Location Relocation',
    'Project Allocation',
    'Other'
  ];

  // ==========================================
  // DATE HELPERS
  // ==========================================

  private getTodayDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  formatDate(date: string): string {
    if (!date) return '';

    const parsed = new Date(`${date}T00:00:00`);

    if (isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  // ==========================================
  // SEARCH AND PAGINATION
  // ==========================================

  get filteredTransfers(): AssetTransferRecord[] {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.transfers;
    }

    return this.transfers.filter(item =>
      [
        item.transferNo,
        item.assetCode,
        item.assetName,
        item.fromDepartment,
        item.toDepartment,
        item.fromEmployee,
        item.toEmployee,
        item.reason,
        item.transferredBy
      ].some(value => value.toLowerCase().includes(search))
    );
  }

  get paginatedTransfers(): AssetTransferRecord[] {
    const start = (this.pageNumber - 1) * this.pageSize;

    return this.filteredTransfers.slice(
      start,
      start + this.pageSize
    );
  }

  get totalPages(): number {
    return Math.max(
      1,
      Math.ceil(this.filteredTransfers.length / this.pageSize)
    );
  }

  get startEntry(): number {
    return this.filteredTransfers.length === 0
      ? 0
      : (this.pageNumber - 1) * this.pageSize + 1;
  }

  get endEntry(): number {
    return Math.min(
      this.pageNumber * this.pageSize,
      this.filteredTransfers.length
    );
  }

  onSearchChange(): void {
    this.pageNumber = 1;
  }

  onPageSizeChange(): void {
    this.pageNumber = 1;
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

  // ==========================================
  // BACK NAVIGATION
  // ==========================================

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  // ==========================================
  // EMPLOYEE HELPERS
  // ==========================================

  get currentEmployee(): TransferEmployee | undefined {
    return this.employees.find(
      employee => employee.id === Number(this.form.currentEmployeeId)
    );
  }

  get newEmployee(): TransferEmployee | undefined {
    return this.employees.find(
      employee => employee.id === Number(this.form.newEmployeeId)
    );
  }

  onCurrentEmployeeChange(): void {
    this.selectedAssetIds = [];
    this.form.selectedAssetId = 0;
    this.assetSearchText = '';
  }

  onNewEmployeeChange(): void {
    const employee = this.newEmployee;

    this.form.newDepartment = employee?.department ?? '';
  }

  // ==========================================
  // ASSET HELPERS
  // ==========================================

  get employeeAssets(): TransferAsset[] {
    if (!this.form.currentEmployeeId) {
      return [];
    }

    return this.assets.filter(asset =>
      asset.employeeId === Number(this.form.currentEmployeeId) &&
      asset.status === 'Assigned'
    );
  }

  get filteredAssets(): TransferAsset[] {
    const search = this.assetSearchText.trim().toLowerCase();

    if (!search) {
      return this.employeeAssets;
    }

    return this.employeeAssets.filter(asset =>
      [
        asset.assetId,
        asset.name,
        asset.brand,
        asset.category
      ].some(value => value.toLowerCase().includes(search))
    );
  }

  toggleAsset(asset: TransferAsset): void {
    const index = this.selectedAssetIds.indexOf(asset.id);

    if (index >= 0) {
      this.selectedAssetIds.splice(index, 1);
    } else {
      this.selectedAssetIds.push(asset.id);
    }

    this.form.selectedAssetId = this.selectedAssetIds.length
      ? this.selectedAssetIds[0]
      : 0;
  }

  isAssetSelected(assetId: number): boolean {
    return this.selectedAssetIds.includes(assetId);
  }

  onAssetDropdownChange(): void {
    const id = Number(this.form.selectedAssetId);

    if (!id) return;

    if (!this.selectedAssetIds.includes(id)) {
      this.selectedAssetIds.push(id);
    }
  }

  // ==========================================
  // OPEN NEW TRANSFER FORM
  // ==========================================

  openNewForm(): void {
    this.isEditMode = false;
    this.editingId = null;

    this.form = {
      transferDate: this.getTodayDate(),
      currentEmployeeId: 0,
      selectedAssetId: 0,
      newEmployeeId: 0,
      newDepartment: '',
      newLocation: '',
      reason: '',
      transferredBy: 'Admin',
      remarks: ''
    };

    this.selectedAssetIds = [];
    this.assetSearchText = '';
    this.showForm = true;
  }

  // ==========================================
  // EDIT TRANSFER
  // ==========================================

  editTransfer(item: AssetTransferRecord): void {
    this.isEditMode = true;
    this.editingId = item.id;

    this.form = {
      transferDate: item.transferDate,
      currentEmployeeId: item.fromEmployeeId,
      selectedAssetId: item.assetId,
      newEmployeeId: item.toEmployeeId,
      newDepartment: item.toDepartment,
      newLocation: item.newLocation,
      reason: item.reason,
      transferredBy: item.transferredBy,
      remarks: item.remarks
    };

    this.selectedAssetIds = [item.assetId];
    this.assetSearchText = '';
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  // ==========================================
  // SAVE / UPDATE TRANSFER
  // ==========================================

  saveTransfer(): void {
    if (!this.form.currentEmployeeId) {
      alert('Please select Current Employee.');
      return;
    }

    if (this.selectedAssetIds.length === 0) {
      alert('Please select at least one asset.');
      return;
    }

    if (!this.form.newEmployeeId) {
      alert('Please select New Employee.');
      return;
    }

    if (
      Number(this.form.currentEmployeeId) ===
      Number(this.form.newEmployeeId)
    ) {
      alert('Current Employee and New Employee cannot be the same.');
      return;
    }

    if (!this.form.newLocation) {
      alert('Please select New Location.');
      return;
    }

    if (!this.form.reason) {
      alert('Please select Transfer Reason.');
      return;
    }

    const fromEmployee = this.currentEmployee;
    const toEmployee = this.newEmployee;

    if (!fromEmployee || !toEmployee) {
      alert('Invalid employee selection.');
      return;
    }

    if (this.isEditMode && this.editingId !== null) {
      const assetId = this.selectedAssetIds[0];
      const asset = this.assets.find(item => item.id === assetId);

      if (!asset) {
        alert('Selected asset was not found.');
        return;
      }

      const index = this.transfers.findIndex(
        item => item.id === this.editingId
      );

      if (index < 0) return;

      this.transfers[index] = {
        ...this.transfers[index],
        transferDate: this.form.transferDate,
        assetId: asset.id,
        assetCode: asset.assetId,
        assetName: asset.name,
        fromDepartment: fromEmployee.department,
        toDepartment: toEmployee.department,
        fromEmployeeId: fromEmployee.id,
        fromEmployee: fromEmployee.name,
        toEmployeeId: toEmployee.id,
        toEmployee: toEmployee.name,
        newLocation: this.form.newLocation,
        reason: this.form.reason,
        transferredBy: this.form.transferredBy,
        remarks: this.form.remarks
      };

      this.transfers = [...this.transfers];
      alert('Asset transfer updated successfully.');
    } else {
      const nextId = Math.max(
        0,
        ...this.transfers.map(item => item.id)
      ) + 1;

      const nextNumber = Math.max(
        0,
        ...this.transfers.map(item =>
          Number(item.transferNo.replace('TRF', '')) || 0
        )
      ) + 1;

      const transferNo = `TRF${String(nextNumber).padStart(4, '0')}`;

      this.selectedAssetIds.forEach((assetId, index) => {
        const asset = this.assets.find(item => item.id === assetId);

        if (!asset) return;

        const record: AssetTransferRecord = {
          id: nextId + index,
          transferNo: index === 0
            ? transferNo
            : `TRF${String(nextNumber + index).padStart(4, '0')}`,
          transferDate: this.form.transferDate,
          assetId: asset.id,
          assetCode: asset.assetId,
          assetName: asset.name,
          fromDepartment: fromEmployee.department,
          toDepartment: toEmployee.department,
          fromEmployeeId: fromEmployee.id,
          fromEmployee: fromEmployee.name,
          toEmployeeId: toEmployee.id,
          toEmployee: toEmployee.name,
          newLocation: this.form.newLocation,
          reason: this.form.reason,
          transferredBy: this.form.transferredBy,
          remarks: this.form.remarks
        };

        this.transfers.unshift(record);

        // Demo-only status/ownership update
        asset.employeeId = toEmployee.id;
        asset.status = 'Assigned';
      });

      this.transfers = [...this.transfers];
      this.pageNumber = 1;

      alert('Asset transfer saved successfully.');
    }

    this.closeForm();
  }

  // ==========================================
  // DELETE TRANSFER
  // ==========================================

  deleteTransfer(item: AssetTransferRecord): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${item.transferNo}?`
    );

    if (!confirmed) return;

    this.transfers = this.transfers.filter(
      transfer => transfer.id !== item.id
    );

    if (this.pageNumber > this.totalPages) {
      this.pageNumber = this.totalPages;
    }
  }

  // ==========================================
  // EXCEL EXPORT
  // ==========================================

  exportExcel(): void {
    const data = this.filteredTransfers.map(item => ({
      'TRANSFER NO.': item.transferNo,
      'DATE': this.formatDate(item.transferDate),
      'ASSET': `${item.assetName} (${item.assetCode})`,
      'FROM DEPT': item.fromDepartment,
      'TO DEPT': item.toDepartment,
      'FROM EMPLOYEE': item.fromEmployee,
      'TO EMPLOYEE': item.toEmployee,
      'REASON': item.reason,
      'TRANSFERRED BY': item.transferredBy
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Asset Transfers'
    );

    XLSX.writeFile(workbook, 'Asset_Transfer.xlsx');
  }

  // ==========================================
  // PDF EXPORT
  // ==========================================

  exportPDF(): void {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFontSize(16);
    doc.text('Asset Transfer Report', 14, 15);

    doc.setFontSize(9);
    doc.text(
      `Total Records: ${this.filteredTransfers.length}`,
      14,
      22
    );

    const rows = this.filteredTransfers.map(item => [
      item.transferNo,
      this.formatDate(item.transferDate),
      `${item.assetName} (${item.assetCode})`,
      item.fromDepartment,
      item.toDepartment,
      item.fromEmployee,
      item.toEmployee,
      item.reason,
      item.transferredBy
    ]);

    autoTable(doc, {
      startY: 28,
      head: [[
        'TRANSFER NO.',
        'DATE',
        'ASSET',
        'FROM DEPT',
        'TO DEPT',
        'FROM EMPLOYEE',
        'TO EMPLOYEE',
        'REASON',
        'TRANSFERRED BY'
      ]],
      body: rows,
      theme: 'grid',
      styles: {
        fontSize: 7,
        cellPadding: 2
      },
      headStyles: {
        fillColor: [41, 41, 28],
        textColor: 255
      }
    });

    doc.save('Asset_Transfer.pdf');
  }
}
