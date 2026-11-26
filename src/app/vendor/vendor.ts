
import { Component } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface VendorRecord {
  vendorCode: string;
  vendorName: string;
  contactPerson: string;
  mobile: string;
  email: string;
  gstNumber: string;
  address: string;
  remarks: string;
}

@Component({
  selector: 'app-vendor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vendor.html',
  styleUrl: './vendor.scss'
})
export class Vendor {

  constructor(private location: Location) {}

  // =====================================================
  // PAGE SETTINGS
  // =====================================================

  pageTitle = 'Vendor';
  pageDescription = 'Manage vendor records';

  isVendorModalOpen = false;
  isEditMode = false;

  editingVendorCode = '';

  // =====================================================
  // SEARCH AND PAGINATION
  // =====================================================

  searchText = '';

  currentPage = 1;
  pageSize = 10;

  // =====================================================
  // HARDCODED VENDOR DATA
  // =====================================================

  vendors: VendorRecord[] = [
    {
      vendorCode: 'VEN0001',
      vendorName: 'TechSupply Co.',
      contactPerson: 'Ramesh Kumar',
      mobile: '9876543210',
      email: 'techsupply@example.com',
      gstNumber: '33ABCDE1234F1Z5',
      address: 'Chennai',
      remarks: 'Computer accessories supplier'
    },
    {
      vendorCode: 'VEN0002',
      vendorName: 'InfoSystem Pvt Ltd',
      contactPerson: 'Suresh Kumar',
      mobile: '9876543211',
      email: 'infosystem@example.com',
      gstNumber: '33ABCDE2234F1Z5',
      address: 'Bangalore',
      remarks: 'IT equipment supplier'
    },
    {
      vendorCode: 'VEN0003',
      vendorName: 'Apple India Store',
      contactPerson: 'Arun Kumar',
      mobile: '9876543212',
      email: 'apple@example.com',
      gstNumber: '33ABCDE3234F1Z5',
      address: 'Chennai',
      remarks: 'Laptop and accessories'
    },
    {
      vendorCode: 'VEN0004',
      vendorName: 'Global Office Mart',
      contactPerson: 'Vijay Kumar',
      mobile: '9876543213',
      email: 'global@example.com',
      gstNumber: '33ABCDE4234F1Z5',
      address: 'Hyderabad',
      remarks: 'Office furniture supplier'
    },
    {
      vendorCode: 'VEN0005',
      vendorName: 'Neelam Digital',
      contactPerson: 'Neelam',
      mobile: '9876543214',
      email: 'neelam@example.com',
      gstNumber: '33ABCDE5234F1Z5',
      address: 'Tirupati',
      remarks: 'Digital equipment supplier'
    }
  ];

  // =====================================================
  // VENDOR FORM
  // =====================================================

  vendorForm = {
    vendorCode: '(auto generated)',
    vendorName: '',
    contactPerson: '',
    mobile: '',
    email: '',
    gstNumber: '',
    address: '',
    remarks: ''
  };

  // =====================================================
  // FILTER VENDORS
  // =====================================================

  get filteredVendors(): VendorRecord[] {

    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.vendors;
    }

    return this.vendors.filter(vendor =>
      vendor.vendorCode.toLowerCase().includes(search) ||
      vendor.vendorName.toLowerCase().includes(search) ||
      vendor.contactPerson.toLowerCase().includes(search) ||
      vendor.mobile.toLowerCase().includes(search) ||
      vendor.email.toLowerCase().includes(search) ||
      vendor.gstNumber.toLowerCase().includes(search)
    );
  }

  filterVendors(): void {
    this.currentPage = 1;
  }

  // =====================================================
  // PAGINATION
  // =====================================================

  get totalPages(): number {
    return Math.max(
      1,
      Math.ceil(this.filteredVendors.length / this.pageSize)
    );
  }

  get paginatedVendors(): VendorRecord[] {

    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredVendors.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  MathMin(first: number, second: number): number {
    return Math.min(first, second);
  }

  changePageSize(): void {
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

  // =====================================================
  // GENERATE VENDOR CODE
  // =====================================================

  generateVendorCode(): string {

    const nextNumber = this.vendors.reduce((max, vendor) => {

      const number = Number(
        vendor.vendorCode.replace('VEN', '')
      );

      return Number.isFinite(number)
        ? Math.max(max, number)
        : max;

    }, 0) + 1;

    return `VEN${String(nextNumber).padStart(4, '0')}`;
  }

  // =====================================================
  // OPEN NEW VENDOR MODAL
  // =====================================================

  openVendorModal(): void {

    this.isEditMode = false;
    this.editingVendorCode = '';

    this.resetVendorForm();

    this.isVendorModalOpen = true;
  }

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  closeVendorModal(): void {

    this.isVendorModalOpen = false;

    this.isEditMode = false;
    this.editingVendorCode = '';

    this.resetVendorForm();
  }

  // =====================================================
  // RESET FORM
  // =====================================================

  resetVendorForm(): void {

    this.vendorForm = {
      vendorCode: '(auto generated)',
      vendorName: '',
      contactPerson: '',
      mobile: '',
      email: '',
      gstNumber: '',
      address: '',
      remarks: ''
    };
  }

  // =====================================================
  // SAVE / UPDATE VENDOR
  // =====================================================

  saveVendor(): void {

    const vendorName = this.vendorForm.vendorName.trim();
    const mobile = this.vendorForm.mobile.trim();
    const email = this.vendorForm.email.trim();

    // Vendor name validation
    if (!vendorName) {
      alert('Please enter Vendor Name.');
      return;
    }

    // Mobile validation
    if (!mobile) {
      alert('Please enter Mobile Number.');
      return;
    }

    if (!/^[0-9+\-\s()]{7,15}$/.test(mobile)) {
      alert('Please enter a valid Mobile Number.');
      return;
    }

    // Email validation
    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      alert('Please enter a valid Email Address.');
      return;
    }

    // Prepare vendor record
    const vendorData: VendorRecord = {
      vendorCode: this.isEditMode
        ? this.editingVendorCode
        : this.generateVendorCode(),

      vendorName,
      contactPerson: this.vendorForm.contactPerson.trim(),
      mobile,
      email,
      gstNumber: this.vendorForm.gstNumber.trim().toUpperCase(),
      address: this.vendorForm.address.trim(),
      remarks: this.vendorForm.remarks.trim()
    };

    // Update existing vendor
    if (this.isEditMode) {

      this.vendors = this.vendors.map(vendor =>
        vendor.vendorCode === this.editingVendorCode
          ? vendorData
          : vendor
      );

      alert('Vendor updated successfully!');

    } else {

      // Add new vendor
      this.vendors = [...this.vendors, vendorData];

      alert('Vendor saved successfully!');
    }

    this.closeVendorModal();

    // Show latest record on first page
    this.currentPage = 1;
  }

  // =====================================================
  // EDIT VENDOR
  // =====================================================

  editVendor(vendor: VendorRecord): void {

    this.isEditMode = true;

    this.editingVendorCode = vendor.vendorCode;

    this.vendorForm = {
      vendorCode: vendor.vendorCode,
      vendorName: vendor.vendorName,
      contactPerson: vendor.contactPerson,
      mobile: vendor.mobile,
      email: vendor.email,
      gstNumber: vendor.gstNumber,
      address: vendor.address,
      remarks: vendor.remarks
    };

    this.isVendorModalOpen = true;
  }

  // =====================================================
  // DELETE VENDOR
  // =====================================================

  deleteVendor(vendorCode: string): void {

    const confirmDelete = confirm(
      `Are you sure you want to delete vendor ${vendorCode}?`
    );

    if (!confirmDelete) {
      return;
    }

    this.vendors = this.vendors.filter(
      vendor => vendor.vendorCode !== vendorCode
    );

    // Correct page after deletion
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    alert('Vendor deleted successfully!');
  }

  // =====================================================
  // EXPORT TO EXCEL
  // =====================================================

  exportExcel(): void {

    if (this.filteredVendors.length === 0) {
      alert('No vendor records available to export.');
      return;
    }

    const exportData = this.filteredVendors.map(vendor => ({
      'Vendor Code': vendor.vendorCode,
      'Vendor Name': vendor.vendorName,
      'Contact Person': vendor.contactPerson,
      'Mobile': vendor.mobile,
      'Email': vendor.email,
      'GST Number': vendor.gstNumber,
      'Address': vendor.address,
      'Remarks': vendor.remarks
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Vendors'
    );

    XLSX.writeFile(
      workbook,
      'Vendor_Records.xlsx'
    );
  }

  // =====================================================
  // EXPORT TO PDF
  // =====================================================

  exportPDF(): void {

    if (this.filteredVendors.length === 0) {
      alert('No vendor records available to export.');
      return;
    }

    const doc = new jsPDF('landscape');

    doc.setFontSize(18);
    doc.text('Vendor Records', 14, 15);

    doc.setFontSize(10);
    doc.text(
      `Total Vendors: ${this.filteredVendors.length}`,
      14,
      23
    );

    const tableRows = this.filteredVendors.map(vendor => [
      vendor.vendorCode,
      vendor.vendorName,
      vendor.contactPerson,
      vendor.mobile,
      vendor.gstNumber
    ]);

    autoTable(doc, {
      startY: 30,

      head: [[
        'Vendor Code',
        'Vendor Name',
        'Contact Person',
        'Mobile',
        'GST Number'
      ]],

      body: tableRows,

      theme: 'grid',

      styles: {
        fontSize: 9,
        cellPadding: 3
      },

      headStyles: {
        fontStyle: 'bold'
      }
    });

    doc.save('Vendor_Records.pdf');
  }

  // =====================================================
  // BACK NAVIGATION
  // =====================================================

  goBack(): void {
    this.location.back();
  }

}
