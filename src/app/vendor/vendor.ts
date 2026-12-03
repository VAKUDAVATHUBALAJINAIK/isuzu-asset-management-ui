
import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import {
  VendorService,
  Vendor as VendorApiModel,
  VendorRequest,
  VendorApiResponse
} from '../services/vendor.service';

// ==========================================
// FRONTEND VENDOR MODEL
// ==========================================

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
export class Vendor implements OnInit, OnDestroy {

  constructor(
    private router: Router,
    private vendorService: VendorService,
    private cdr: ChangeDetectorRef
  ) {}

  // ==========================================
  // PAGE SETTINGS
  // ==========================================

  pageTitle = 'Vendor';
  pageDescription = 'Manage vendor records';

  isVendorModalOpen = false;
  isEditMode = false;
  isLoading = false;

  editingVendorCode = '';

  // ==========================================
  // DELETE CONFIRMATION MODAL
  // ==========================================

  isDeleteModalOpen = false;
  selectedVendorCode = '';
  isDeleting = false;

  // ==========================================
  // NOTIFICATION
  // AUTO HIDE AFTER 3 SECONDS
  // ==========================================

  notificationMessage = '';

  notificationType: 'success' | 'error' = 'success';

  private notificationTimer: ReturnType<typeof setTimeout> | null = null;

  showNotification(
    message: string,
    type: 'success' | 'error'
  ): void {

    // Clear previous notification timer
    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
      this.notificationTimer = null;
    }

    this.notificationMessage = message;
    this.notificationType = type;

    this.cdr.detectChanges();

    // Automatically hide notification after 3 seconds
    this.notificationTimer = setTimeout(() => {

      this.notificationMessage = '';
      this.notificationTimer = null;

      this.cdr.detectChanges();

    }, 3000);
  }

  clearNotification(): void {

    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
      this.notificationTimer = null;
    }

    this.notificationMessage = '';

    this.cdr.detectChanges();
  }

  // ==========================================
  // COMPONENT DESTROY
  // ==========================================

  ngOnDestroy(): void {

    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
      this.notificationTimer = null;
    }

  }

  // ==========================================
  // SEARCH AND PAGINATION
  // ==========================================

  searchText = '';

  currentPage = 1;
  pageSize = 10;

  // ==========================================
  // VENDOR DATA FROM SQL SERVER
  // ==========================================

  vendors: VendorRecord[] = [];

  // ==========================================
  // VENDOR FORM
  // ==========================================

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

  // ==========================================
  // INITIALIZE COMPONENT
  // ==========================================

  ngOnInit(): void {
    this.loadVendors();
  }

  // ==========================================
  // GET ALL VENDORS FROM API
  // ==========================================

  loadVendors(): void {

    this.isLoading = true;
    this.cdr.detectChanges();

    this.vendorService.getAllVendors().subscribe({

      next: (response: VendorApiResponse<VendorApiModel[]>) => {

        console.log('API Response:', response);
        console.log('Vendor Data:', response.data);

        this.vendors = (response.data || []).map(
          (vendor: VendorApiModel) => this.mapVendor(vendor)
        );

        // Keep current page within valid pagination range
        this.currentPage = Math.min(
          this.currentPage,
          this.totalPages
        );

        this.isLoading = false;

        console.log('Mapped Vendors:', this.vendors);
        console.log('Total Vendors:', this.vendors.length);

        this.cdr.detectChanges();

      },

      error: (error: HttpErrorResponse) => {

        console.error('GetAllVendors Error:', error);

        this.isLoading = false;

        this.showNotification(
          this.getErrorMessage(
            error,
            'Unable to retrieve vendors.'
          ),
          'error'
        );

        this.cdr.detectChanges();

      }

    });
  }

  // ==========================================
  // MAP API DATA TO FRONTEND MODEL
  // ==========================================

  private mapVendor(vendor: VendorApiModel): VendorRecord {

    return {
      vendorCode: vendor.vendor_Code || '',
      vendorName: vendor.vendor_Name || '',
      contactPerson: vendor.contact_Person || '',
      mobile: vendor.mobile || '',
      email: vendor.email || '',
      gstNumber: vendor.gsT_Number || '',
      address: vendor.address || '',
      remarks: vendor.remarks || ''
    };

  }

  // ==========================================
  // FILTER VENDORS
  // ==========================================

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

  // ==========================================
  // PAGINATION - TOTAL PAGES
  // ==========================================

  get totalPages(): number {

    return Math.max(
      1,
      Math.ceil(this.filteredVendors.length / this.pageSize)
    );

  }

  // ==========================================
  // PAGINATION - DISPLAY VENDORS
  // ==========================================

  get paginatedVendors(): VendorRecord[] {

    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredVendors.slice(
      startIndex,
      startIndex + this.pageSize
    );

  }

  // ==========================================
  // PAGINATION - START RECORD
  // ==========================================

  get startRecord(): number {

    return this.filteredVendors.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;

  }

  // ==========================================
  // PAGINATION - END RECORD
  // ==========================================

  get endRecord(): number {

    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredVendors.length
    );

  }

  // ==========================================
  // PAGINATION - PAGE NUMBERS
  // ==========================================

  get pageNumbers(): number[] {

    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );

  }

  // ==========================================
  // PAGINATION - CHANGE PAGE SIZE
  // ==========================================

  changePageSize(): void {

    this.currentPage = 1;

    this.cdr.detectChanges();

  }

  // ==========================================
  // PAGINATION - PREVIOUS PAGE
  // ==========================================

  previousPage(): void {

    if (this.currentPage > 1) {

      this.currentPage--;

      this.cdr.detectChanges();

    }

  }

  // ==========================================
  // PAGINATION - NEXT PAGE
  // ==========================================

  nextPage(): void {

    if (this.currentPage < this.totalPages) {

      this.currentPage++;

      this.cdr.detectChanges();

    }

  }

  // ==========================================
  // PAGINATION - SELECT PAGE
  // ==========================================

  goToPage(page: number): void {

    if (page >= 1 && page <= this.totalPages) {

      this.currentPage = page;

      this.cdr.detectChanges();

    }

  }

  // ==========================================
  // OPEN NEW VENDOR MODAL
  // ==========================================

  openVendorModal(): void {

    this.clearNotification();

    this.isEditMode = false;
    this.editingVendorCode = '';

    this.resetVendorForm();

    this.isVendorModalOpen = true;

    this.cdr.detectChanges();

  }

  // ==========================================
  // CLOSE VENDOR MODAL
  // ==========================================

  closeVendorModal(): void {

    this.isVendorModalOpen = false;

    this.isEditMode = false;
    this.editingVendorCode = '';

    this.resetVendorForm();

    this.cdr.detectChanges();

  }

  // ==========================================
  // RESET VENDOR FORM
  // ==========================================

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

  // ==========================================
  // VALIDATE VENDOR FORM
  // ==========================================

  private validateVendorForm(): boolean {

    const vendorName = this.vendorForm.vendorName.trim();
    const mobile = this.vendorForm.mobile.trim();
    const email = this.vendorForm.email.trim();
    const gstNumber = this.vendorForm.gstNumber.trim().toUpperCase();

    if (!vendorName) {

      this.showNotification(
        'Please enter Vendor Name.',
        'error'
      );

      return false;

    }

    if (vendorName.length < 2 || vendorName.length > 150) {

      this.showNotification(
        'Vendor Name must contain 2 to 150 characters.',
        'error'
      );

      return false;

    }

    if (!mobile) {

      this.showNotification(
        'Please enter Mobile Number.',
        'error'
      );

      return false;

    }

    if (!/^[6-9][0-9]{9}$/.test(mobile)) {

      this.showNotification(
        'Please enter a valid 10-digit Indian Mobile Number.',
        'error'
      );

      return false;

    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {

      this.showNotification(
        'Please enter a valid Email Address.',
        'error'
      );

      return false;

    }

    if (
      gstNumber &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstNumber)
    ) {

      this.showNotification(
        'Please enter a valid 15-character GST Number.',
        'error'
      );

      return false;

    }

    return true;

  }

  // ==========================================
  // PREPARE API REQUEST
  // ==========================================

  private prepareVendorRequest(): VendorRequest {

    return {

      vendor_Name: this.vendorForm.vendorName.trim(),

      contact_Person:
        this.vendorForm.contactPerson.trim() || null,

      mobile: this.vendorForm.mobile.trim(),

      email:
        this.vendorForm.email.trim().toLowerCase() || null,

      gsT_Number:
        this.vendorForm.gstNumber.trim().toUpperCase() || null,

      address:
        this.vendorForm.address.trim() || null,

      remarks:
        this.vendorForm.remarks.trim() || null

    };

  }

  // ==========================================
  // SAVE / UPDATE VENDOR
  // ==========================================

  saveVendor(): void {

    this.clearNotification();

    if (!this.validateVendorForm()) {
      return;
    }

    const vendorData = this.prepareVendorRequest();

    // ======================================
    // UPDATE EXISTING VENDOR
    // ======================================

    if (this.isEditMode) {

      if (!this.editingVendorCode) {

        this.showNotification(
          'Vendor Code is missing.',
          'error'
        );

        return;

      }

      this.vendorService.updateVendor(
        this.editingVendorCode,
        vendorData
      ).subscribe({

        next: (response: VendorApiResponse<{ vendor_Code: string }>) => {

          this.closeVendorModal();

          this.showNotification(
            response.message || 'Vendor Updated Successfully!',
            'success'
          );

          this.loadVendors();

        },

        error: (error: HttpErrorResponse) => {

          this.showNotification(
            this.getErrorMessage(
              error,
              'Unable to update vendor.'
            ),
            'error'
          );

        }

      });

    }

    // ======================================
    // SAVE NEW VENDOR
    // ======================================

    else {

      this.vendorService.saveVendor(
        vendorData
      ).subscribe({

        next: (response: VendorApiResponse<{ vendor_Code: string }>) => {

          this.closeVendorModal();

          this.currentPage = 1;

          this.showNotification(
            response.message || 'Vendor Saved Successfully!',
            'success'
          );

          this.loadVendors();

        },

        error: (error: HttpErrorResponse) => {

          this.showNotification(
            this.getErrorMessage(
              error,
              'Unable to save vendor.'
            ),
            'error'
          );

        }

      });

    }

  }

  // ==========================================
  // EDIT VENDOR - GET BY CODE
  // ==========================================

  editVendor(vendor: VendorRecord): void {

    this.clearNotification();

    this.vendorService.getVendorByCode(
      vendor.vendorCode
    ).subscribe({

      next: (response: VendorApiResponse<VendorApiModel>) => {

        if (!response.data) {

          this.showNotification(
            'Vendor details not found.',
            'error'
          );

          return;

        }

        const selectedVendor = this.mapVendor(response.data);

        this.isEditMode = true;

        this.editingVendorCode = selectedVendor.vendorCode;

        this.vendorForm = {

          vendorCode: selectedVendor.vendorCode,
          vendorName: selectedVendor.vendorName,
          contactPerson: selectedVendor.contactPerson,
          mobile: selectedVendor.mobile,
          email: selectedVendor.email,
          gstNumber: selectedVendor.gstNumber,
          address: selectedVendor.address,
          remarks: selectedVendor.remarks

        };

        this.isVendorModalOpen = true;

        this.cdr.detectChanges();

      },

      error: (error: HttpErrorResponse) => {

        this.showNotification(
          this.getErrorMessage(
            error,
            'Unable to retrieve vendor details.'
          ),
          'error'
        );

      }

    });

  }

  // ==========================================
  // OPEN DELETE CONFIRMATION MODAL
  // ==========================================

  deleteVendor(vendorCode: string): void {

    this.clearNotification();

    this.selectedVendorCode = vendorCode;

    this.isDeleteModalOpen = true;

    this.cdr.detectChanges();

  }

  // ==========================================
  // CANCEL DELETE
  // ==========================================

  cancelDelete(): void {

    if (this.isDeleting) {
      return;
    }

    this.isDeleteModalOpen = false;

    this.selectedVendorCode = '';

    this.cdr.detectChanges();

  }

  // ==========================================
  // CONFIRM DELETE VENDOR
  // ==========================================

  confirmDeleteVendor(): void {

    if (!this.selectedVendorCode || this.isDeleting) {
      return;
    }

    this.isDeleting = true;

    this.cdr.detectChanges();

    const deletedCode = this.selectedVendorCode;

    this.vendorService.deleteVendor(
      deletedCode
    ).subscribe({

      next: (response: VendorApiResponse<{ vendor_Code: string }>) => {

        this.isDeleting = false;

        this.isDeleteModalOpen = false;

        this.selectedVendorCode = '';

        this.showNotification(
          response.message ||
          `Vendor ${deletedCode} Deleted Successfully!`,
          'success'
        );

        this.loadVendors();

        this.cdr.detectChanges();

      },

      error: (error: HttpErrorResponse) => {

        this.isDeleting = false;

        this.showNotification(
          this.getErrorMessage(
            error,
            'Unable to delete vendor.'
          ),
          'error'
        );

        this.cdr.detectChanges();

      }

    });

  }

  // ==========================================
  // API ERROR MESSAGE
  // ==========================================

  private getErrorMessage(
    error: HttpErrorResponse,
    fallbackMessage: string
  ): string {

    const apiMessage = error?.error?.message;

    if (
      typeof apiMessage === 'string' &&
      apiMessage.trim()
    ) {
      return apiMessage;
    }

    return fallbackMessage;

  }

  // ==========================================
  // EXPORT TO EXCEL
  // ==========================================

  exportExcel(): void {

    if (this.filteredVendors.length === 0) {

      this.showNotification(
        'No vendor records available to export.',
        'error'
      );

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

    this.showNotification(
      'Vendor Excel file exported successfully.',
      'success'
    );

  }

  // ==========================================
  // EXPORT TO PDF
  // ==========================================

  exportPDF(): void {

    if (this.filteredVendors.length === 0) {

      this.showNotification(
        'No vendor records available to export.',
        'error'
      );

      return;

    }

    const doc = new jsPDF('landscape');

    doc.setFontSize(18);

    doc.text(
      'Vendor Records',
      14,
      15
    );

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
        fillColor: [41, 41, 28],
        textColor: 255,
        fontStyle: 'bold'
      }

    });

    doc.save('Vendor_Records.pdf');

    this.showNotification(
      'Vendor PDF file exported successfully.',
      'success'
    );

  }

  // ==========================================
  // BACK TO DASHBOARD
  // ==========================================

  goBack(): void {

    this.router.navigateByUrl('/dashboard');

  }

}
