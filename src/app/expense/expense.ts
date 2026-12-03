
import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import {
  ExpenseService,
  Expense as ExpenseApiModel,
  ExpenseApiResponse
} from '../services/expense.service';

// ==========================================
// FRONTEND EXPENSE MODEL
// ==========================================

interface ExpenseRecord {
  expenseNo: string;
  expenseDate: string;
  category: string;
  paidTo: string;
  amount: number;
  mode: string;
  remarks: string;
}

@Component({
  selector: 'app-expense',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './expense.html',
  styleUrl: './expense.scss'
})
export class Expense implements OnInit, OnDestroy {

  constructor(
    private location: Location,
    private expenseService: ExpenseService,
    private cdr: ChangeDetectorRef
  ) {}

  // ==========================================
  // PAGE SETTINGS
  // ==========================================

  pageTitle = 'Expense';
  pageDescription = 'Manage expense records';

  isLoading = false;
  isSaving = false;

  // ==========================================
  // NOTIFICATION
  // ==========================================

  notificationMessage = '';

  notificationType: 'success' | 'error' = 'success';

  private notificationTimeout: ReturnType<typeof setTimeout> | null = null;

  showNotification(
    message: string,
    type: 'success' | 'error'
  ): void {

    if (this.notificationTimeout) {
      clearTimeout(this.notificationTimeout);
      this.notificationTimeout = null;
    }

    this.notificationMessage = message;
    this.notificationType = type;

    this.cdr.detectChanges();

    this.notificationTimeout = setTimeout(() => {

      this.notificationMessage = '';
      this.notificationTimeout = null;

      this.cdr.detectChanges();

    }, 3000);
  }

  clearNotification(): void {

    if (this.notificationTimeout) {
      clearTimeout(this.notificationTimeout);
      this.notificationTimeout = null;
    }

    this.notificationMessage = '';

    this.cdr.detectChanges();
  }

  ngOnDestroy(): void {

    if (this.notificationTimeout) {
      clearTimeout(this.notificationTimeout);
      this.notificationTimeout = null;
    }
  }

  // ==========================================
  // EXPENSE DATA
  // ==========================================

  expenses: ExpenseRecord[] = [];

  // ==========================================
  // DROPDOWN DATA
  // ==========================================

  categories: string[] = [
    'Repair',
    'Fuel',
    'Insurance',
    'Rental',
    'Misc'
  ];

  paymentModes: string[] = [
    'Cash',
    'UPI',
    'Bank Transfer',
    'Cheque',
    'Card'
  ];

  // ==========================================
  // SEARCH AND PAGINATION
  // ==========================================

  searchText = '';

  currentPage = 1;
  pageSize = 10;

  pageSizeOptions = [5, 10, 25, 50];

  // ==========================================
  // EXPENSE MODAL VARIABLES
  // ==========================================

  isExpenseModalOpen = false;
  isEditMode = false;

  editingExpenseNo = '';

  // ==========================================
  // DELETE CONFIRMATION MODAL
  // ==========================================

  isDeleteConfirmOpen = false;

  expenseToDeleteNo: string | null = null;

  isDeleting = false;

  // ==========================================
  // EXPENSE FORM
  // ==========================================

  expenseForm = {
    expenseNo: '',
    expenseDate: '',
    category: 'Repair',
    paidTo: '',
    amount: null as number | null,
    mode: 'Cash',
    remarks: ''
  };

  // ==========================================
  // INITIALIZATION
  // ==========================================

  ngOnInit(): void {
    this.loadExpenses();
  }

  // ==========================================
  // BACK NAVIGATION
  // ==========================================

  goBack(): void {
    this.location.back();
  }

  // ==========================================
  // TODAY DATE
  // ==========================================

  private getTodayDate(): string {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // ==========================================
  // MAP API DATA TO FRONTEND MODEL
  // ==========================================

  private mapExpense(
    expense: ExpenseApiModel
  ): ExpenseRecord {

    return {
      expenseNo: expense.expense_No || '',

      expenseDate: expense.expense_Date
        ? String(expense.expense_Date).substring(0, 10)
        : '',

      category: expense.category || '',

      paidTo: expense.paid_To || '',

      amount: Number(expense.amount || 0),

      mode: expense.payment_Mode || '',

      remarks: expense.remarks || ''
    };
  }

  // ==========================================
  // GET ALL EXPENSES FROM API
  // ==========================================

  loadExpenses(): void {

    this.isLoading = true;

    this.cdr.detectChanges();

    this.expenseService.GetAllExpenses().subscribe({

      next: (
        response: ExpenseApiResponse<ExpenseApiModel[]>
      ) => {

        console.log('Expense API Response:', response);
        console.log('Expense API Data:', response.data);

        if (response.status && Array.isArray(response.data)) {

          this.expenses = response.data.map(
            (expense: ExpenseApiModel) => this.mapExpense(expense)
          );

          this.expenses.sort((a, b) =>
            b.expenseNo.localeCompare(a.expenseNo)
          );

          this.currentPage = Math.min(
            this.currentPage,
            this.totalPages
          );

          console.log('Mapped Expenses:', this.expenses);
          console.log('Total Expenses:', this.expenses.length);

        } else {

          this.expenses = [];

          this.showNotification(
            response.message || 'Unable to retrieve expenses.',
            'error'
          );
        }

        this.isLoading = false;

        this.cdr.detectChanges();

      },

      error: (error: HttpErrorResponse) => {

        console.error('GetAllExpenses Error:', error);

        this.isLoading = false;

        this.showNotification(
          this.getErrorMessage(
            error,
            'Unable to retrieve expenses.'
          ),
          'error'
        );

        this.cdr.detectChanges();

      }

    });
  }

  // ==========================================
  // FILTER EXPENSES
  // ==========================================

  get filteredExpenses(): ExpenseRecord[] {

    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.expenses;
    }

    return this.expenses.filter((expense: ExpenseRecord) =>

      expense.expenseNo.toLowerCase().includes(search) ||

      expense.expenseDate.toLowerCase().includes(search) ||

      this.formatDate(expense.expenseDate).toLowerCase().includes(search) ||

      expense.category.toLowerCase().includes(search) ||

      expense.paidTo.toLowerCase().includes(search) ||

      expense.mode.toLowerCase().includes(search) ||

      expense.remarks.toLowerCase().includes(search) ||

      expense.amount.toString().includes(search)

    );
  }

  filterExpenses(): void {
    this.currentPage = 1;
  }

  // ==========================================
  // PAGINATION
  // ==========================================

  get totalPages(): number {

    return Math.max(
      1,
      Math.ceil(this.filteredExpenses.length / this.pageSize)
    );
  }

  get paginatedExpenses(): ExpenseRecord[] {

    const startIndex =
      (this.currentPage - 1) * this.pageSize;

    return this.filteredExpenses.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get startEntry(): number {

    return this.filteredExpenses.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endEntry(): number {

    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredExpenses.length
    );
  }

  get totalAmount(): number {

    return this.filteredExpenses.reduce(
      (total: number, expense: ExpenseRecord) =>
        total + expense.amount,
      0
    );
  }

  get totalExpenseCount(): number {
    return this.filteredExpenses.length;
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

  // ==========================================
  // OPEN NEW EXPENSE MODAL
  // ==========================================

  openExpenseModal(): void {

    if (this.isSaving) {
      return;
    }

    this.clearNotification();

    this.isEditMode = false;
    this.editingExpenseNo = '';

    this.resetExpenseForm();

    this.isExpenseModalOpen = true;

    this.cdr.detectChanges();
  }

  // ==========================================
  // CLOSE EXPENSE MODAL
  // ==========================================

  closeExpenseModal(): void {

    if (this.isSaving) {
      return;
    }

    this.isExpenseModalOpen = false;

    this.isEditMode = false;
    this.editingExpenseNo = '';

    this.resetExpenseForm();

    this.cdr.detectChanges();
  }

  // ==========================================
  // RESET EXPENSE FORM
  // ==========================================

  resetExpenseForm(): void {

    this.expenseForm = {
      expenseNo: '',
      expenseDate: this.getTodayDate(),
      category: 'Repair',
      paidTo: '',
      amount: null,
      mode: 'Cash',
      remarks: ''
    };
  }

  // ==========================================
  // VALIDATE EXPENSE FORM
  // ==========================================

  private validateExpenseForm(): boolean {

    const paidTo = this.expenseForm.paidTo.trim();

    const amount = Number(this.expenseForm.amount);

    if (!this.expenseForm.expenseDate) {

      this.showNotification(
        'Please select Expense Date.',
        'error'
      );

      return false;
    }

    if (!this.expenseForm.category) {

      this.showNotification(
        'Please select Category.',
        'error'
      );

      return false;
    }

    if (!paidTo) {

      this.showNotification(
        'Please enter Paid To.',
        'error'
      );

      return false;
    }

    if (!Number.isFinite(amount) || amount <= 0) {

      this.showNotification(
        'Please enter a valid Amount greater than zero.',
        'error'
      );

      return false;
    }

    if (!this.expenseForm.mode) {

      this.showNotification(
        'Please select Payment Mode.',
        'error'
      );

      return false;
    }

    return true;
  }

  // ==========================================
  // PREPARE EXPENSE API REQUEST
  // ==========================================

  private prepareExpenseRequest(): ExpenseApiModel {

    return {

      expense_Date: this.expenseForm.expenseDate,

      category: this.expenseForm.category,

      paid_To: this.expenseForm.paidTo.trim(),

      amount: Number(this.expenseForm.amount),

      payment_Mode: this.expenseForm.mode,

      remarks: this.expenseForm.remarks.trim() || null

    };
  }

  // ==========================================
  // SAVE / UPDATE EXPENSE
  // ==========================================

  saveExpense(): void {

    this.clearNotification();

    if (this.isSaving) {
      return;
    }

    if (!this.validateExpenseForm()) {
      return;
    }

    const expenseData = this.prepareExpenseRequest();

    console.log('Expense Request Payload:', expenseData);

    this.isSaving = true;

    this.cdr.detectChanges();

    // ======================================
    // UPDATE EXISTING EXPENSE
    // ======================================

    if (this.isEditMode) {

      if (!this.editingExpenseNo) {

        this.isSaving = false;

        this.showNotification(
          'Expense Number is missing.',
          'error'
        );

        return;
      }

      this.expenseService.UpdateExpense(
        this.editingExpenseNo,
        expenseData
      ).subscribe({

        next: (
          response: ExpenseApiResponse<any>
        ) => {

          this.isSaving = false;

          if (response.status) {

            this.isExpenseModalOpen = false;

            this.isEditMode = false;
            this.editingExpenseNo = '';

            this.resetExpenseForm();

            this.currentPage = 1;

            this.showNotification(
              response.message || 'Expense Updated Successfully!',
              'success'
            );

            this.loadExpenses();

          } else {

            this.showNotification(
              response.message || 'Expense update failed.',
              'error'
            );
          }

          this.cdr.detectChanges();

        },

        error: (error: HttpErrorResponse) => {

          this.isSaving = false;

          console.error('Update Expense Error:', error);

          this.showNotification(
            this.getErrorMessage(
              error,
              'Unable to update expense.'
            ),
            'error'
          );

          this.cdr.detectChanges();

        }

      });

    }

    // ======================================
    // SAVE NEW EXPENSE
    // ======================================

    else {

      this.expenseService.SaveExpense(
        expenseData
      ).subscribe({

        next: (
          response: ExpenseApiResponse<any>
        ) => {

          this.isSaving = false;

          if (response.status) {

            this.isExpenseModalOpen = false;

            this.isEditMode = false;
            this.editingExpenseNo = '';

            this.resetExpenseForm();

            this.currentPage = 1;
            this.searchText = '';

            this.showNotification(
              response.message || 'Expense Saved Successfully!',
              'success'
            );

            this.loadExpenses();

          } else {

            this.showNotification(
              response.message || 'Expense could not be saved.',
              'error'
            );
          }

          this.cdr.detectChanges();

        },

        error: (error: HttpErrorResponse) => {

          this.isSaving = false;

          console.error('Save Expense Error:', error);

          this.showNotification(
            this.getErrorMessage(
              error,
              'Unable to save expense.'
            ),
            'error'
          );

          this.cdr.detectChanges();

        }

      });

    }
  }

  // ==========================================
  // EDIT EXPENSE - GET BY NUMBER
  // ==========================================

  editExpense(expense: ExpenseRecord): void {

    this.clearNotification();

    if (this.isSaving) {
      return;
    }

    this.isLoading = true;

    this.cdr.detectChanges();

    this.expenseService.GetExpenseById(
      expense.expenseNo
    ).subscribe({

      next: (
        response: ExpenseApiResponse<ExpenseApiModel>
      ) => {

        this.isLoading = false;

        if (response.status && response.data) {

          const selectedExpense = this.mapExpense(response.data);

          this.isEditMode = true;

          this.editingExpenseNo = selectedExpense.expenseNo;

          this.expenseForm = {

            expenseNo: selectedExpense.expenseNo,

            expenseDate: selectedExpense.expenseDate,

            category: selectedExpense.category,

            paidTo: selectedExpense.paidTo,

            amount: selectedExpense.amount,

            mode: selectedExpense.mode,

            remarks: selectedExpense.remarks

          };

          this.isExpenseModalOpen = true;

          this.cdr.detectChanges();

        } else {

          this.showNotification(
            response.message || 'Unable to retrieve expense details.',
            'error'
          );
        }

      },

      error: (error: HttpErrorResponse) => {

        this.isLoading = false;

        console.error('Get Expense By ID Error:', error);

        this.showNotification(
          this.getErrorMessage(
            error,
            'Unable to retrieve expense details.'
          ),
          'error'
        );

        this.cdr.detectChanges();

      }

    });
  }

  // ==========================================
  // OPEN DELETE CONFIRMATION MODAL
  // ==========================================

  deleteExpense(expenseNo: string): void {

    if (this.isDeleting || this.isLoading) {
      return;
    }

    this.clearNotification();

    this.expenseToDeleteNo = expenseNo;

    this.isDeleteConfirmOpen = true;

    this.cdr.detectChanges();
  }

  // ==========================================
  // CANCEL DELETE
  // ==========================================

  cancelDeleteExpense(): void {

    if (this.isDeleting) {
      return;
    }

    this.isDeleteConfirmOpen = false;

    this.expenseToDeleteNo = null;

    this.cdr.detectChanges();
  }

  // ==========================================
  // CONFIRM DELETE EXPENSE
  // ==========================================

  confirmDeleteExpense(): void {

    if (
      !this.expenseToDeleteNo ||
      this.isDeleting
    ) {
      return;
    }

    const expenseNo = this.expenseToDeleteNo;

    const isLastRecordOnPage =
      this.paginatedExpenses.length === 1 &&
      this.currentPage > 1;

    this.isDeleting = true;

    this.cdr.detectChanges();

    this.expenseService.DeleteExpense(
      expenseNo
    ).subscribe({

      next: (
        response: ExpenseApiResponse<any>
      ) => {

        this.isDeleting = false;

        if (response.status) {

          this.isDeleteConfirmOpen = false;

          this.expenseToDeleteNo = null;

          if (isLastRecordOnPage) {
            this.currentPage--;
          }

          this.showNotification(
            response.message || 'Expense deleted successfully.',
            'success'
          );

          this.loadExpenses();

        } else {

          this.showNotification(
            'Unable to delete expense.',
            'error'
          );
        }

        this.cdr.detectChanges();

      },

      error: (error: HttpErrorResponse) => {

        this.isDeleting = false;

        console.error('Delete Expense Error:', error);

        this.showNotification(
          'Unable to delete expense.',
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

    const apiError = error?.error;

    if (typeof apiError === 'string' && apiError.trim()) {
      return apiError;
    }

    if (
      typeof apiError?.message === 'string' &&
      apiError.message.trim()
    ) {
      return apiError.message;
    }

    if (
      typeof apiError?.title === 'string' &&
      apiError.title.trim()
    ) {
      return apiError.title;
    }

    if (apiError?.errors && typeof apiError.errors === 'object') {

      const validationMessages = Object.values(
        apiError.errors as Record<string, unknown>
      )
        .flatMap(value =>
          Array.isArray(value) ? value : [value]
        )
        .filter(value => typeof value === 'string');

      if (validationMessages.length > 0) {
        return validationMessages.join(' ');
      }
    }

    if (error.status === 400) {
      return 'Invalid expense details. Please check the entered values.';
    }

    if (error.status === 0) {
      return 'Unable to connect to Expense API. Please check whether the API is running.';
    }

    return fallbackMessage;
  }

  // ==========================================
  // FORMAT DATE
  // ==========================================

  formatDate(date: string): string {

    if (!date) {
      return '';
    }

    const datePart = date.substring(0, 10);

    const [year, month, day] = datePart.split('-');

    const dateObject = new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    );

    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(dateObject);
  }

  // ==========================================
  // EXPORT EXCEL
  // ==========================================

  exportExcel(): void {

    if (this.filteredExpenses.length === 0) {

      this.showNotification(
        'No expense records available to export.',
        'error'
      );

      return;
    }

    const exportData = this.filteredExpenses.map(
      (expense: ExpenseRecord) => ({

        'Expense No.': expense.expenseNo,

        'Date': this.formatDate(expense.expenseDate),

        'Category': expense.category,

        'Paid To': expense.paidTo,

        'Amount': expense.amount,

        'Mode': expense.mode,

        'Remarks': expense.remarks

      })
    );

    const worksheet = XLSX.utils.json_to_sheet(exportData);

    XLSX.utils.sheet_add_aoa(
      worksheet,
      [
        [],
        ['Total Expenses', this.totalExpenseCount],
        ['Total Amount', this.totalAmount]
      ],
      { origin: -1 }
    );

    worksheet['!cols'] = [
      { wch: 18 },
      { wch: 18 },
      { wch: 18 },
      { wch: 22 },
      { wch: 15 },
      { wch: 18 },
      { wch: 30 }
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Expenses'
    );

    // Download directly. No success notification.
    XLSX.writeFile(workbook, 'Expense_Report.xlsx');
  }

  // ==========================================
  // EXPORT PDF
  // ==========================================

  exportPDF(): void {

    if (this.filteredExpenses.length === 0) {

      this.showNotification(
        'No expense records available to export.',
        'error'
      );

      return;
    }

    const doc = new jsPDF('landscape');

    doc.setFontSize(18);
    doc.text('ISUZU ASSET MANAGEMENT', 14, 15);

    doc.setFontSize(13);
    doc.text('Expense Report', 14, 24);

    doc.setFontSize(10);

    doc.text(
      `Generated Date: ${this.formatDate(this.getTodayDate())}`,
      14,
      32
    );

    doc.text(
      `Total Expenses: ${this.totalExpenseCount}`,
      14,
      39
    );

    doc.text(
      `Total Amount: Rs. ${this.totalAmount.toLocaleString('en-IN')}`,
      14,
      46
    );

    const tableData = this.filteredExpenses.map(
      (expense: ExpenseRecord) => [

        expense.expenseNo,

        this.formatDate(expense.expenseDate),

        expense.category,

        expense.paidTo,

        `Rs. ${expense.amount.toLocaleString('en-IN')}`,

        expense.mode,

        expense.remarks

      ]
    );

    autoTable(doc, {

      startY: 53,

      head: [[
        'Expense No.',
        'Date',
        'Category',
        'Paid To',
        'Amount',
        'Mode',
        'Remarks'
      ]],

      body: tableData,

      theme: 'grid',

      styles: {
        fontSize: 9,
        cellPadding: 3
      },

      headStyles: {
        fillColor: [41, 41, 27],
        textColor: 255
      }

    });

    // Download directly. No success notification.
    doc.save('Expense_Report.pdf');
  }

}
