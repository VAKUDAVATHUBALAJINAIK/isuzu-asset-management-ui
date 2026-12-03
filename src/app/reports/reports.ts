
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ReportColumn {
  key: string;
  label: string;
}

interface ReportConfig {
  name: string;
  filterLabel?: string;
  filterKey?: string;
  dateKey: string;
  totalKey?: string;
  columns: ReportColumn[];
  data: Record<string, any>[];
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.html',
  styleUrl: './reports.scss'
})
export class Reports {

  constructor(private router: Router) {}

  // ==========================================
  // FILTERS AND PAGINATION
  // ==========================================

  fromDate = '';
  toDate = '';
  selectedFilter = '';
  searchTerm = '';
  currentPage = 1;
  pageSize = 10;

  // ==========================================
  // REPORT CONFIGURATIONS AND SAMPLE DATA
  // ==========================================

  reports: ReportConfig[] = [

    // ASSET
    {
      name: 'Asset',
      filterLabel: 'Select Asset',
      filterKey: 'assetId',
      dateKey: 'date',
      totalKey: 'purchaseValue',
      columns: [
        { key: 'assetId', label: 'ASSET ID' },
        { key: 'assetName', label: 'ASSET NAME' },
        { key: 'category', label: 'CATEGORY' },
        { key: 'brand', label: 'BRAND' },
        { key: 'department', label: 'DEPARTMENT' },
        { key: 'status', label: 'STATUS' },
        { key: 'purchaseValue', label: 'PURCHASE VALUE' },
        { key: 'bookValue', label: 'BOOK VALUE' },
        { key: 'date', label: 'DATE' }
      ],
      data: [
        { assetId: 'AST-1001', assetName: 'Dell Latitude 5520', category: 'Laptop', brand: 'Dell', department: 'IT', status: 'Assigned', purchaseValue: 85000, bookValue: 68000, date: '2026-08-01' },
        { assetId: 'AST-1002', assetName: 'HP ProDesk 400', category: 'Desktop', brand: 'HP', department: 'Admin', status: 'Available', purchaseValue: 65000, bookValue: 52000, date: '2026-08-05' },
        { assetId: 'AST-1003', assetName: 'Samsung Monitor', category: 'Monitor', brand: 'Samsung', department: 'IT', status: 'Assigned', purchaseValue: 22000, bookValue: 18000, date: '2026-08-10' },
        { assetId: 'AST-1004', assetName: 'Canon Printer', category: 'Printer', brand: 'Canon', department: 'Admin', status: 'Maintenance', purchaseValue: 18000, bookValue: 12000, date: '2026-08-12' },
        { assetId: 'AST-1005', assetName: 'Lenovo ThinkPad', category: 'Laptop', brand: 'Lenovo', department: 'Finance', status: 'Available', purchaseValue: 92000, bookValue: 79000, date: '2026-08-15' }
      ]
    },

    // EMPLOYEE
    {
      name: 'Employee',
      filterLabel: 'Select Employee',
      filterKey: 'employeeName',
      dateKey: 'joiningDate',
      columns: [
        { key: 'employeeId', label: 'EMPLOYEE ID' },
        { key: 'employeeName', label: 'EMPLOYEE NAME' },
        { key: 'department', label: 'DEPARTMENT' },
        { key: 'designation', label: 'DESIGNATION' },
        { key: 'mobile', label: 'MOBILE' },
        { key: 'email', label: 'EMAIL' },
        { key: 'joiningDate', label: 'JOINING DATE' },
        { key: 'status', label: 'STATUS' }
      ],
      data: [
        { employeeId: 'EMP001', employeeName: 'Ravi Kumar', department: 'IT', designation: 'Developer', mobile: '9876543210', email: 'ravi@example.com', joiningDate: '2026-01-10', status: 'Active' },
        { employeeId: 'EMP002', employeeName: 'Suresh Kumar', department: 'Admin', designation: 'Manager', mobile: '9876543211', email: 'suresh@example.com', joiningDate: '2026-02-15', status: 'Active' },
        { employeeId: 'EMP003', employeeName: 'Priya Sharma', department: 'Finance', designation: 'Accountant', mobile: '9876543212', email: 'priya@example.com', joiningDate: '2026-03-12', status: 'Active' },
        { employeeId: 'EMP004', employeeName: 'Arun Kumar', department: 'Operations', designation: 'Executive', mobile: '9876543213', email: 'arun@example.com', joiningDate: '2026-04-08', status: 'Active' }
      ]
    },

    // DEPRECIATION
    {
      name: 'Depreciation',
      dateKey: 'date',
      totalKey: 'depreciation',
      columns: [
        { key: 'assetId', label: 'ASSET ID' },
        { key: 'assetName', label: 'ASSET NAME' },
        { key: 'purchaseValue', label: 'PURCHASE VALUE' },
        { key: 'bookValue', label: 'BOOK VALUE' },
        { key: 'depreciation', label: 'DEPRECIATION' },
        { key: 'rate', label: 'RATE (%)' },
        { key: 'date', label: 'DATE' }
      ],
      data: [
        { assetId: 'AST-1001', assetName: 'Dell Latitude 5520', purchaseValue: 85000, bookValue: 68000, depreciation: 17000, rate: 20, date: '2026-08-01' },
        { assetId: 'AST-1002', assetName: 'HP ProDesk 400', purchaseValue: 65000, bookValue: 52000, depreciation: 13000, rate: 20, date: '2026-08-05' },
        { assetId: 'AST-1003', assetName: 'Samsung Monitor', purchaseValue: 22000, bookValue: 18000, depreciation: 4000, rate: 18, date: '2026-08-10' }
      ]
    },

    // ASSIGNMENT
    {
      name: 'Assignment',
      dateKey: 'date',
      columns: [
        { key: 'no', label: 'NO.' },
        { key: 'date', label: 'DATE' },
        { key: 'employee', label: 'EMPLOYEE' },
        { key: 'asset', label: 'ASSET' },
        { key: 'department', label: 'DEPARTMENT' }
      ],
      data: [
        { no: 'ASN0021', date: '2026-08-09', employee: 'Rahim Ahmed', asset: 'Apple MacBook Pro 16"', department: 'IT' },
        { no: 'ASN0020', date: '2026-08-09', employee: 'Jamil Hossain', asset: 'HP EliteBook 840 G8', department: 'Operations' },
        { no: 'ASN0019', date: '2026-08-09', employee: 'Karim Uddin', asset: 'Dell PowerEdge T350 Server', department: 'HR' },
        { no: 'ASN0018', date: '2026-08-09', employee: 'Sadia Afrin', asset: 'Fortinet FortiGate 60F Firewall', department: 'Marketing' },
        { no: 'ASN0017', date: '2026-08-09', employee: 'Anisur Rahman', asset: 'Logitech MX Master 3S Mouse, Cisco Catalyst 24-Port Switch', department: 'Operations' },
        { no: 'ASN0016', date: '2026-08-08', employee: 'Fatima Begum', asset: 'Logitech MX Master 3S Mouse', department: 'Finance' },
        { no: 'ASN0015', date: '2026-08-08', employee: 'Karim Uddin', asset: 'Sony WH-1000XM5 Headset', department: 'HR' },
        { no: 'ASN0014', date: '2026-08-08', employee: 'Arifur Rahman', asset: 'Ergonomic Mesh Chair', department: 'IT' },
        { no: 'ASN0013', date: '2026-08-28', employee: 'Jamil Hossain', asset: 'HP LaserJet Pro M404dn', department: 'Operations' },
        { no: 'ASN0012', date: '2026-08-14', employee: 'Abdul Alim', asset: 'Apple MacBook Pro 16"', department: 'Operations' },
        { no: 'ASN0011', date: '2026-08-13', employee: 'Ravi Kumar', asset: 'Dell Latitude 5520', department: 'IT' },
        { no: 'ASN0010', date: '2026-08-12', employee: 'Priya Sharma', asset: 'Samsung Monitor', department: 'Finance' }
      ]
    },

    // RETURN
    {
      name: 'Return',
      dateKey: 'date',
      columns: [
        { key: 'no', label: 'NO.' },
        { key: 'date', label: 'DATE' },
        { key: 'employee', label: 'EMPLOYEE' },
        { key: 'asset', label: 'ASSET' },
        { key: 'condition', label: 'CONDITION' }
      ],
      data: [
        { no: 'RET0007', date: '2026-08-09', employee: 'Jamil Hossain', asset: 'HP LaserJet Pro M404dn', condition: 'Good' },
        { no: 'RET0006', date: '2026-08-09', employee: 'Anisur Rahman', asset: 'Cisco Catalyst 24-Port Switch', condition: 'Good' },
        { no: 'RET0005', date: '2026-08-08', employee: 'Abdul Alim', asset: 'Apple MacBook Pro 16"', condition: 'Good' },
        { no: 'RET0004', date: '2026-08-08', employee: 'Fatima Begum', asset: 'Logitech MX Master 3S Mouse', condition: 'Good' },
        { no: 'RET0003', date: '2026-08-07', employee: 'Anisur Rahman', asset: 'Sony WH-1000XM5 Headset', condition: 'Good' }
      ]
    },

    // TRANSFER
    {
      name: 'Transfer',
      dateKey: 'date',
      columns: [
        { key: 'no', label: 'NO.' },
        { key: 'date', label: 'DATE' },
        { key: 'asset', label: 'ASSET' },
        { key: 'fromDept', label: 'FROM DEPT' },
        { key: 'toDept', label: 'TO DEPT' }
      ],
      data: [
        { no: 'TRF0004', date: '2026-08-09', asset: 'Apple MacBook Pro 16"', fromDept: 'Operations', toDept: 'IT' },
        { no: 'TRF0003', date: '2026-08-09', asset: 'Dell PowerEdge T350 Server', fromDept: 'Finance', toDept: 'HR' },
        { no: 'TRF0002', date: '2026-08-08', asset: 'Sony WH-1000XM5 Headset', fromDept: 'Operations', toDept: 'HR' },
        { no: 'TRF0001', date: '2026-08-07', asset: 'Epson EB-E01 XGA Projector', fromDept: 'Operations', toDept: 'Finance' }
      ]
    },

    // MAINTENANCE
    {
      name: 'Maintenance',
      dateKey: 'date',
      totalKey: 'cost',
      columns: [
        { key: 'no', label: 'NO.' },
        { key: 'date', label: 'DATE' },
        { key: 'asset', label: 'ASSET' },
        { key: 'type', label: 'TYPE' },
        { key: 'cost', label: 'COST' }
      ],
      data: [
        { no: 'MNT0004', date: '2026-08-09', asset: 'Dell PowerEdge T350 Server', type: 'Corrective', cost: 5000 },
        { no: 'MNT0003', date: '2026-08-09', asset: 'Modular Workstation Desk', type: 'Corrective', cost: 1200 },
        { no: 'MNT0002', date: '2026-08-08', asset: 'Dell Latitude 5440 Laptop', type: 'Preventive', cost: 4500 },
        { no: 'MNT0001', date: '2026-08-07', asset: 'Toyota Innova Crysta (Company Car)', type: 'Preventive', cost: 12000 }
      ]
    },

    // VENDOR
    {
      name: 'Vendor',
      dateKey: 'date',
      columns: [
        { key: 'code', label: 'VENDOR CODE' },
        { key: 'name', label: 'VENDOR NAME' },
        { key: 'contact', label: 'CONTACT PERSON' },
        { key: 'mobile', label: 'MOBILE' },
        { key: 'email', label: 'EMAIL' },
        { key: 'gst', label: 'GST NUMBER' },
        { key: 'date', label: 'REGISTERED DATE' }
      ],
      data: [
        { code: 'VEN0001', name: 'TechSupply Co.', contact: 'Rajesh', mobile: '9876543212', email: 'tech@example.com', gst: '33ABCDE1234F1Z5', date: '2026-08-01' },
        { code: 'VEN0002', name: 'InfoSystem Pvt Ltd', contact: 'Kumar', mobile: '9876543213', email: 'info@example.com', gst: '33FGHIJ5678K1Z2', date: '2026-08-05' },
        { code: 'VEN0003', name: 'Apple India Store', contact: 'Arun', mobile: '9876543214', email: 'apple@example.com', gst: '33KLMNO9012P1Z3', date: '2026-08-08' }
      ]
    },

    // EXPENSE
    {
      name: 'Expense',
      dateKey: 'date',
      totalKey: 'amount',
      columns: [
        { key: 'no', label: 'EXPENSE NO.' },
        { key: 'date', label: 'DATE' },
        { key: 'category', label: 'CATEGORY' },
        { key: 'paidTo', label: 'PAID TO' },
        { key: 'amount', label: 'AMOUNT' },
        { key: 'mode', label: 'PAYMENT MODE' },
        { key: 'remarks', label: 'REMARKS' }
      ],
      data: [
        { no: 'EXP0001', date: '2026-08-05', category: 'Repair', paidTo: 'ABC Office Solutions', amount: 2500, mode: 'UPI', remarks: 'Printer repair' },
        { no: 'EXP0002', date: '2026-08-09', category: 'Fuel', paidTo: 'City Fuel Station', amount: 1800, mode: 'Cash', remarks: 'Vehicle fuel' },
        { no: 'EXP0003', date: '2026-08-12', category: 'Insurance', paidTo: 'Secure Insurance', amount: 7500, mode: 'Bank Transfer', remarks: 'Vehicle insurance' }
      ]
    }
  ];

  activeReport: ReportConfig = this.reports[0];

  // ==========================================
  // BACK TO DASHBOARD
  // ==========================================

  goToDashboard(): void {
    this.router.navigateByUrl('/dashboard');
  }

  // ==========================================
  // REPORT TAB SELECTION
  // ==========================================

  selectReport(report: ReportConfig): void {
    this.activeReport = report;
    this.resetFilters();
  }

  get hasDropdown(): boolean {
    return !!this.activeReport.filterKey;
  }

  get shouldShowRows(): boolean {
    return !this.hasDropdown || !!this.selectedFilter;
  }

  get filterOptions(): string[] {
    const key = this.activeReport.filterKey;

    if (!key) {
      return [];
    }

    return [
      ...new Set(
        this.activeReport.data
          .map(row => row[key])
          .filter(value => value !== null && value !== undefined && value !== '')
      )
    ];
  }

  // ==========================================
  // FILTERED DATA
  // ==========================================

  get filteredRows(): Record<string, any>[] {
    if (!this.shouldShowRows) {
      return [];
    }

    let rows = [...this.activeReport.data];

    if (this.selectedFilter && this.activeReport.filterKey) {
      const key = this.activeReport.filterKey;
      rows = rows.filter(row => String(row[key]) === this.selectedFilter);
    }

    if (this.fromDate) {
      rows = rows.filter(row =>
        String(row[this.activeReport.dateKey] || '') >= this.fromDate
      );
    }

    if (this.toDate) {
      rows = rows.filter(row =>
        String(row[this.activeReport.dateKey] || '') <= this.toDate
      );
    }

    const search = this.searchTerm.trim().toLowerCase();

    if (search) {
      rows = rows.filter(row =>
        this.activeReport.columns.some(column =>
          String(row[column.key] ?? '').toLowerCase().includes(search)
        )
      );
    }

    return rows;
  }

  onFilterChange(): void {
    this.currentPage = 1;
  }

  resetFilters(): void {
    this.fromDate = '';
    this.toDate = '';
    this.selectedFilter = '';
    this.searchTerm = '';
    this.currentPage = 1;
  }

  // ==========================================
  // PAGINATION
  // ==========================================

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredRows.length / this.pageSize));
  }

  get pages(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  get paginatedRows(): Record<string, any>[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredRows.slice(start, start + this.pageSize);
  }

  get startRecord(): number {
    return this.filteredRows.length
      ? (this.currentPage - 1) * this.pageSize + 1
      : 0;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredRows.length
    );
  }

  get grandTotal(): number | null {
    const key = this.activeReport.totalKey;

    if (!key) {
      return null;
    }

    return this.filteredRows.reduce(
      (sum, row) => sum + Number(row[key] || 0),
      0
    );
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  changePageSize(): void {
    this.currentPage = 1;
  }

  // ==========================================
  // VALUE FORMATTING
  // ==========================================

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  }

  formatCell(value: any, key: string): string {
    if (value === null || value === undefined || value === '') {
      return '—';
    }

    if (['purchaseValue', 'bookValue', 'depreciation', 'cost', 'amount'].includes(key)) {
      return this.formatCurrency(Number(value));
    }

    return String(value);
  }

  // ==========================================
  // EXCEL EXPORT
  // ==========================================

  exportExcel(): void {
    const rows = this.filteredRows;

    if (!rows.length) {
      alert('No report records available to export.');
      return;
    }

    const exportData = rows.map(row => {
      const item: Record<string, any> = {};

      this.activeReport.columns.forEach(column => {
        item[column.label] = this.formatCell(row[column.key], column.key);
      });

      return item;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      this.activeReport.name
    );

    XLSX.writeFile(
      workbook,
      `${this.activeReport.name}_Report.xlsx`
    );
  }

  // ==========================================
  // PDF EXPORT
  // ==========================================

  exportPDF(): void {
    const rows = this.filteredRows;

    if (!rows.length) {
      alert('No report records available to export.');
      return;
    }

    const doc = new jsPDF('landscape');

    doc.setFontSize(16);
    doc.text(`${this.activeReport.name} Report`, 14, 15);

    doc.setFontSize(9);
    doc.text(`Total Records: ${rows.length}`, 14, 22);

    const headers = this.activeReport.columns.map(column => column.label);

    const body = rows.map(row =>
      this.activeReport.columns.map(column =>
        this.formatCell(row[column.key], column.key)
      )
    );

    autoTable(doc, {
      head: [headers],
      body,
      startY: 28,
      theme: 'grid',
      styles: {
        fontSize: 8,
        cellPadding: 3
      },
      headStyles: {
        fillColor: [41, 41, 28],
        textColor: 255
      }
    });

    doc.save(`${this.activeReport.name}_Report.pdf`);
  }

  // ==========================================
  // PRINT REPORT
  // ==========================================

  printReport(): void {
    const rows = this.filteredRows;

    if (!rows.length) {
      alert('No report records available to print.');
      return;
    }

    const headers = this.activeReport.columns
      .map(column => `<th>${this.escapeHtml(column.label)}</th>`)
      .join('');

    const body = rows.map(row => `
      <tr>
        ${this.activeReport.columns.map(column =>
          `<td>${this.escapeHtml(this.formatCell(row[column.key], column.key))}</td>`
        ).join('')}
      </tr>
    `).join('');

    const printWindow = window.open('', '_blank');

    if (!printWindow) {
      alert('Please allow pop-ups to print the report.');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${this.escapeHtml(this.activeReport.name)} Report</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h2 { margin-bottom: 6px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background: #29291c; color: white; }
          th, td { border: 1px solid #ccc; padding: 9px; text-align: left; font-size: 11px; }
          tr:nth-child(even) { background: #fffde0; }
        </style>
      </head>
      <body>
        <h2>${this.escapeHtml(this.activeReport.name)} Report</h2>
        <p>Total Records: ${rows.length}</p>
        <table>
          <thead><tr>${headers}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
