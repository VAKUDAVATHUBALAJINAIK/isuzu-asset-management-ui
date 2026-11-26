
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// ==========================================
// INTERFACES
// ==========================================

interface AssetReturnRecord {
  id: number;
  returnNo: string;
  returnDate: string;
  employeeId: number;
  employeeName: string;
  assetId: number;
  assetName: string;
  condition: string;
  damageStatus: string;
  remarks: string;
}

interface Employee {
  id: number;
  code: string;
  name: string;
}

interface AssignedAsset {
  id: number;
  employeeId: number;
  assetCode: string;
  name: string;
}

// ==========================================
// COMPONENT
// ==========================================

@Component({
  selector: 'app-asset-return',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asset-return.html',
  styleUrl: './asset-return.scss'
})
export class AssetReturn {

  constructor(
    private router: Router
  ) {}

  // ==========================================
  // PAGE STATE
  // ==========================================

  searchText = '';
  currentPage = 1;
  pageSize = 10;

  showForm = false;
  isEditMode = false;

  // ==========================================
  // EMPLOYEES
  // ==========================================

  employees: Employee[] = [
    { id: 1, code: 'EMP001', name: 'Rahul Sharmasa' },
    { id: 5, code: 'EMP005', name: 'Vakudavathu Balaji naik' }
  ];

  // ==========================================
  // ASSIGNED ASSETS
  // ==========================================

  assignedAssets: AssignedAsset[] = [
    {
      id: 69,
      employeeId: 1,
      assetCode: 'AST-0069',
      name: 'Lenovo Laptop'
    },
    {
      id: 72,
      employeeId: 1,
      assetCode: 'AST-0072',
      name: 'Keyboard'
    },
    {
      id: 74,
      employeeId: 5,
      assetCode: 'AST-0074',
      name: 'Dell Laptop'
    },
    {
      id: 75,
      employeeId: 5,
      assetCode: 'AST-0075',
      name: 'HP Keyboard'
    }
  ];

  // ==========================================
  // ASSET RETURN RECORDS
  // ==========================================

  returns: AssetReturnRecord[] = [
    {
      id: 6,
      returnNo: 'RET0006',
      returnDate: '2026-08-09',
      employeeId: 1,
      employeeName: 'Anisur Rahman',
      assetId: 69,
      assetName: 'Cisco Catalyst 24-Port Switch',
      condition: 'Good',
      damageStatus: 'No Damage',
      remarks: ''
    },
    {
      id: 5,
      returnNo: 'RET0005',
      returnDate: '2026-08-08',
      employeeId: 5,
      employeeName: 'Abdul Alim',
      assetId: 70,
      assetName: 'Apple MacBook Pro 16"',
      condition: 'Good',
      damageStatus: 'No Damage',
      remarks: ''
    },
    {
      id: 4,
      returnNo: 'RET0004',
      returnDate: '2026-08-08',
      employeeId: 1,
      employeeName: 'Fatima Begum',
      assetId: 71,
      assetName: 'Logitech MX Master 3S Mouse',
      condition: 'Good',
      damageStatus: 'No Damage',
      remarks: ''
    },
    {
      id: 3,
      returnNo: 'RET0003',
      returnDate: '2026-08-07',
      employeeId: 5,
      employeeName: 'Anisur Rahman',
      assetId: 72,
      assetName: 'Sony WH-1000XM5 Headset',
      condition: 'Good',
      damageStatus: 'No Damage',
      remarks: ''
    }
  ];

  // ==========================================
  // FORM MODEL
  // ==========================================

  form = {
    id: 0,
    returnNo: '',
    returnDate: this.getToday(),
    employeeId: null as number | null,
    assetId: null as number | null,
    condition: 'Good',
    damageStatus: 'No Damage',
    remarks: ''
  };

  // ==========================================
  // DATE
  // ==========================================

  private getToday(): string {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // ==========================================
  // BACK TO DASHBOARD
  // ==========================================

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  // ==========================================
  // SEARCH
  // ==========================================

  get filteredReturns(): AssetReturnRecord[] {

    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return [...this.returns].sort((a, b) => b.id - a.id);
    }

    return this.returns
      .filter(item =>
        item.returnNo.toLowerCase().includes(search) ||
        item.employeeName.toLowerCase().includes(search) ||
        item.assetName.toLowerCase().includes(search) ||
        item.condition.toLowerCase().includes(search) ||
        item.damageStatus.toLowerCase().includes(search) ||
        item.returnDate.toLowerCase().includes(search)
      )
      .sort((a, b) => b.id - a.id);
  }

  // ==========================================
  // PAGINATION
  // ==========================================

  get totalRecords(): number {
    return this.filteredReturns.length;
  }

  get totalPages(): number {
    return Math.ceil(this.totalRecords / this.pageSize);
  }

  get paginatedReturns(): AssetReturnRecord[] {

    const start = (this.currentPage - 1) * this.pageSize;

    return this.filteredReturns.slice(
      start,
      start + this.pageSize
    );
  }

  get startRecord(): number {
    return this.totalRecords === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.totalRecords
    );
  }

  onSearchChange(): void {
    this.currentPage = 1;
  }

  changePageSize(value: number | string): void {
    this.pageSize = Number(value);
    this.currentPage = 1;
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  // ==========================================
  // EMPLOYEE ASSET FILTER
  // ==========================================

  get employeeAssets(): AssignedAsset[] {

    if (!this.form.employeeId) {
      return [];
    }

    return this.assignedAssets.filter(
      asset => asset.employeeId === Number(this.form.employeeId)
    );
  }

  onEmployeeChange(): void {
    this.form.assetId = null;
  }

  // ==========================================
  // GENERATE RETURN NUMBER
  // ==========================================

  private generateReturnNo(): string {

    const maxId = this.returns.reduce(
      (max, item) => Math.max(max, item.id),
      0
    );

    return `RET${String(maxId + 1).padStart(4, '0')}`;
  }

  // ==========================================
  // OPEN NEW FORM
  // ==========================================

  openNewForm(): void {

    this.isEditMode = false;

    this.form = {
      id: 0,
      returnNo: this.generateReturnNo(),
      returnDate: this.getToday(),
      employeeId: null,
      assetId: null,
      condition: 'Good',
      damageStatus: 'No Damage',
      remarks: ''
    };

    this.showForm = true;
  }

  // ==========================================
  // EDIT RETURN
  // ==========================================

  editReturn(item: AssetReturnRecord): void {

    this.isEditMode = true;

    this.form = {
      id: item.id,
      returnNo: item.returnNo,
      returnDate: item.returnDate,
      employeeId: item.employeeId,
      assetId: item.assetId,
      condition: item.condition,
      damageStatus: item.damageStatus,
      remarks: item.remarks
    };

    this.showForm = true;
  }

  // ==========================================
  // CLOSE FORM
  // ==========================================

  closeForm(): void {
    this.showForm = false;
  }

  // ==========================================
  // SAVE / UPDATE RETURN
  // ==========================================

  saveReturn(): void {

    if (
      !this.form.returnDate ||
      !this.form.employeeId ||
      !this.form.assetId
    ) {
      alert('Please fill all required fields.');
      return;
    }

    const employee = this.employees.find(
      item => item.id === Number(this.form.employeeId)
    );

    const asset = this.assignedAssets.find(
      item => item.id === Number(this.form.assetId)
    );

    if (!employee || !asset) {
      alert('Please select a valid employee and asset.');
      return;
    }

    const existingReturn = this.returns.find(
      item =>
        item.assetId === asset.id &&
        item.id !== this.form.id
    );

    if (existingReturn) {
      alert('This asset already has a return record.');
      return;
    }

    const record: AssetReturnRecord = {

      id: this.isEditMode
        ? this.form.id
        : Math.max(0, ...this.returns.map(item => item.id)) + 1,

      returnNo: this.form.returnNo,
      returnDate: this.form.returnDate,

      employeeId: employee.id,
      employeeName: employee.name,

      assetId: asset.id,
      assetName: asset.name,

      condition: this.form.condition,
      damageStatus: this.form.damageStatus,
      remarks: this.form.remarks
    };

    if (this.isEditMode) {

      const index = this.returns.findIndex(
        item => item.id === this.form.id
      );

      if (index !== -1) {
        this.returns[index] = record;
      }

    } else {

      this.returns.unshift(record);

    }

    this.currentPage = 1;
    this.showForm = false;
  }

  // ==========================================
  // DELETE RETURN
  // ==========================================

  deleteReturn(item: AssetReturnRecord): void {

    const confirmed = confirm(
      `Are you sure you want to delete ${item.returnNo}?`
    );

    if (!confirmed) {
      return;
    }

    this.returns = this.returns.filter(
      record => record.id !== item.id
    );

    if (
      this.currentPage > this.totalPages &&
      this.currentPage > 1
    ) {
      this.currentPage--;
    }
  }

  // ==========================================
  // EXCEL COMPATIBLE CSV EXPORT
  // ==========================================

  exportExcel(): void {

    const headers = [
      'Return No.',
      'Date',
      'Employee',
      'Asset',
      'Condition',
      'Damage',
      'Remarks'
    ];

    const rows = this.filteredReturns.map(item => [
      item.returnNo,
      item.returnDate,
      item.employeeName,
      item.assetName,
      item.condition,
      item.damageStatus,
      item.remarks
    ]);

    const csv = [
      headers,
      ...rows
    ].map(row =>
      row.map(value =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(',')
    ).join('\r\n');

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'Asset_Returns.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

  // ==========================================
  // PDF / PRINT
  // ==========================================

  exportPDF(): void {
    window.print();
  }

  // ==========================================
  // DATE FORMAT
  // ==========================================

  formatDate(value: string): string {

    if (!value) {
      return '';
    }

    const date = new Date(value + 'T00:00:00');

    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

}
