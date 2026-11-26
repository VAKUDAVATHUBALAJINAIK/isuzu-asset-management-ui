
import { Component } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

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
export class Expense {

  constructor(private location: Location) {}

  // ==========================================
  // EXPENSE DATA
  // ==========================================

  expenses: ExpenseRecord[] = [
    {
      expenseNo: 'EXP0002',
      expenseDate: '2026-08-09',
      category: 'Repair',
      paidTo: 'xyz',
      amount: 1800,
      mode: 'Cash',
      remarks: ''
    },
    {
      expenseNo: 'EXP0001',
      expenseDate: '2026-08-08',
      category: 'Repair',
      paidTo: 'XYZ',
      amount: 1201,
      mode: 'Cash',
      remarks: ''
    }
  ];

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
  pageSize = 10;
  currentPage = 1;
  pageSizeOptions = [5, 10, 25, 50];

  // ==========================================
  // MODAL VARIABLES
  // ==========================================

  isExpenseModalOpen = false;
  isEditMode = false;
  editingExpenseNo = '';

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
  // BACK BUTTON
  // ==========================================

  goBack(): void {
    this.location.back();
  }

  // ==========================================
  // DATE HELPER
  // ==========================================

  private getTodayDate(): string {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // ==========================================
  // FILTER EXPENSES
  // ==========================================

  get filteredExpenses(): ExpenseRecord[] {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.expenses;
    }

    return this.expenses.filter(expense =>
      expense.expenseNo.toLowerCase().includes(search) ||
      expense.expenseDate.toLowerCase().includes(search) ||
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
    const startIndex = (this.currentPage - 1) * this.pageSize;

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
      (total, expense) => total + expense.amount,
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
  // GENERATE EXPENSE NUMBER
  // ==========================================

  private generateExpenseNo(): string {
    const highestNumber = this.expenses.reduce((max, expense) => {
      const number = Number(expense.expenseNo.replace('EXP', ''));

      return Number.isFinite(number)
        ? Math.max(max, number)
        : max;
    }, 0);

    return `EXP${String(highestNumber + 1).padStart(4, '0')}`;
  }

  // ==========================================
  // OPEN ADD EXPENSE MODAL
  // ==========================================

  openExpenseModal(): void {
    this.isEditMode = false;
    this.editingExpenseNo = '';

    this.resetExpenseForm();

    this.expenseForm.expenseNo = this.generateExpenseNo();

    this.isExpenseModalOpen = true;
  }

  // ==========================================
  // CLOSE MODAL
  // ==========================================

  closeExpenseModal(): void {
    this.isExpenseModalOpen = false;
    this.isEditMode = false;
    this.editingExpenseNo = '';

    this.resetExpenseForm();
  }

  // ==========================================
  // RESET FORM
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
  // SAVE / UPDATE EXPENSE
  // ==========================================

  saveExpense(): void {
    const paidTo = this.expenseForm.paidTo.trim();
    const amount = Number(this.expenseForm.amount);

    if (!this.expenseForm.expenseDate) {
      alert('Please select Expense Date.');
      return;
    }

    if (!this.expenseForm.category) {
      alert('Please select Category.');
      return;
    }

    if (!paidTo) {
      alert('Please enter Paid To.');
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      alert('Please enter a valid Amount greater than zero.');
      return;
    }

    if (!this.expenseForm.mode) {
      alert('Please select Payment Mode.');
      return;
    }

    if (this.isEditMode) {
      const index = this.expenses.findIndex(
        expense => expense.expenseNo === this.editingExpenseNo
      );

      if (index === -1) {
        alert('Expense record not found.');
        return;
      }

      this.expenses = this.expenses.map((expense, i) =>
        i === index
          ? {
              ...expense,
              expenseDate: this.expenseForm.expenseDate,
              category: this.expenseForm.category,
              paidTo,
              amount,
              mode: this.expenseForm.mode,
              remarks: this.expenseForm.remarks.trim()
            }
          : expense
      );

      alert('Expense updated successfully!');
    } else {
      const newExpense: ExpenseRecord = {
        expenseNo: this.expenseForm.expenseNo || this.generateExpenseNo(),
        expenseDate: this.expenseForm.expenseDate,
        category: this.expenseForm.category,
        paidTo,
        amount,
        mode: this.expenseForm.mode,
        remarks: this.expenseForm.remarks.trim()
      };

      this.expenses = [newExpense, ...this.expenses];

      alert('Expense saved successfully!');
    }

    this.currentPage = 1;
    this.closeExpenseModal();
  }

  // ==========================================
  // EDIT EXPENSE
  // ==========================================

  editExpense(expense: ExpenseRecord): void {
    this.isEditMode = true;
    this.editingExpenseNo = expense.expenseNo;

    this.expenseForm = {
      expenseNo: expense.expenseNo,
      expenseDate: expense.expenseDate,
      category: expense.category,
      paidTo: expense.paidTo,
      amount: expense.amount,
      mode: expense.mode,
      remarks: expense.remarks
    };

    this.isExpenseModalOpen = true;
  }

  // ==========================================
  // DELETE EXPENSE
  // ==========================================

  deleteExpense(expenseNo: string): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${expenseNo}?`
    );

    if (!confirmed) {
      return;
    }

    this.expenses = this.expenses.filter(
      expense => expense.expenseNo !== expenseNo
    );

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    alert('Expense deleted successfully!');
  }

  // ==========================================
  // FORMAT DATE
  // ==========================================

  formatDate(date: string): string {
    if (!date) {
      return '';
    }

    const [year, month, day] = date.split('-');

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
    const exportData = this.filteredExpenses.map(expense => ({
      'Expense No.': expense.expenseNo,
      'Date': this.formatDate(expense.expenseDate),
      'Category': expense.category,
      'Paid To': expense.paidTo,
      'Amount': expense.amount,
      'Mode': expense.mode,
      'Remarks': expense.remarks
    }));

    if (exportData.length === 0) {
      alert('No expense records available to export.');
      return;
    }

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

    XLSX.writeFile(workbook, 'Expense_Report.xlsx');
  }

  // ==========================================
  // EXPORT PDF
  // ==========================================

  exportPDF(): void {
    if (this.filteredExpenses.length === 0) {
      alert('No expense records available to export.');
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

    const tableData = this.filteredExpenses.map(expense => [
      expense.expenseNo,
      this.formatDate(expense.expenseDate),
      expense.category,
      expense.paidTo,
      `Rs. ${expense.amount.toLocaleString('en-IN')}`,
      expense.mode,
      expense.remarks
    ]);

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

    doc.save('Expense_Report.pdf');
  }
}
