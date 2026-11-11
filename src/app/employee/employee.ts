
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  EmployeeService,
  Employee as EmployeeApiModel
} from '../services/employee.service';

interface EmployeeRecord {
  id: number;
  employeeId: string;
  name: string;
  initials: string;
  designation: string;
  department: string;
  branch: string;
  mobile: string;
  email: string;
  active: boolean;
  date_Of_Joining: string | null;
  address: string;
  remarks: string;
  profile_Photo: string | null;
}

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee.html',
  styleUrl: './employee.scss'
})
export class Employee implements OnInit {

  // =====================================================
  // PAGE SETTINGS
  // =====================================================

  searchText = '';
  selectedDepartment = '';
  pageSize = 8;
  currentPage = 1;

  showForm = false;
  modalMode: 'add' | 'edit' | 'view' = 'add';

  selectedEmployee: EmployeeRecord | null = null;

  // =====================================================
  // API DATA
  // =====================================================

  employees: EmployeeRecord[] = [];

  loading = false;
  isSaving = false;
  isDeleting = false;

  pageError = '';
  successMessage = '';

  totalRecords = 0;
  apiTotalPages = 0;

  // =====================================================
  // EMPLOYEE FORM
  // =====================================================

  form: EmployeeRecord = this.emptyEmployee();

  constructor(
    private readonly employeeService: EmployeeService
  ) {}

  // =====================================================
  // INITIALIZE COMPONENT
  // =====================================================

  ngOnInit(): void {
    this.loadEmployees();
  }

  // =====================================================
  // DEPARTMENT LIST
  // =====================================================

  get departments(): string[] {
    return [
      ...new Set(
        this.employees
          .map(employee => employee.department)
          .filter(department => !!department)
      )
    ].sort();
  }

  // =====================================================
  // FILTER EMPLOYEES
  // =====================================================

 get filteredEmployees(): EmployeeRecord[] {
  return this.employees;
}
  // =====================================================
  // PAGINATION
  // =====================================================

  get totalPages(): number {
    return this.apiTotalPages ||
      Math.max(1, Math.ceil(this.totalRecords / this.pageSize));
  }

  get paginatedEmployees(): EmployeeRecord[] {
    // API already returns the requested page.
    return this.filteredEmployees;
  }

  get showingStart(): number {
    return this.totalRecords > 0
      ? (this.currentPage - 1) * this.pageSize + 1
      : 0;
  }

  get showingEnd(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.totalRecords
    );
  }

  // =====================================================
  // EMPTY EMPLOYEE
  // =====================================================

  private emptyEmployee(): EmployeeRecord {
    return {
      id: 0,
      employeeId: '',
      name: '',
      initials: '',
      designation: '',
      department: '',
      branch: '',
      mobile: '',
      email: '',
      active: true,
      date_Of_Joining: null,
      address: '',
      remarks: '',
      profile_Photo: null
    };
  }

  // =====================================================
  // MAP API EMPLOYEE TO UI MODEL
  // =====================================================

  private mapEmployee(employee: EmployeeApiModel): EmployeeRecord {

    const name = employee.employee_Name || '';

    return {
      id: employee.employee_Id ?? 0,

      employeeId: employee.employee_Code || '',

      name,

      initials: name
        .trim()
        .split(/\s+/)
        .map(part => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),

      designation: employee.designation || '',

      department: employee.department || '',

      branch: employee.branch || '',

      mobile: employee.mobile || '',

      email: employee.email || '',

      active: employee.is_Active,

      date_Of_Joining: employee.date_Of_Joining
        ? employee.date_Of_Joining.substring(0, 10)
        : null,

      address: employee.address || '',

      remarks: employee.remarks || '',

      profile_Photo: employee.profile_Photo ?? null
    };
  }

  // =====================================================
  // GET ALL EMPLOYEES API
  // GET /api/Employee/GetAllEmployees
  // =====================================================

  loadEmployees(): void {

    this.loading = true;
    this.pageError = '';

    this.employeeService.getAllEmployees(
      this.currentPage,
      this.pageSize,
      this.searchText,
      this.selectedDepartment
    ).subscribe({

      next: response => {

        const raw: any = response;

        // Supports direct and wrapped API responses.
        const result = raw?.data ?? raw;

        const records: any[] = Array.isArray(result)
          ? result
          : result?.employees ??
            result?.Employees ??
            raw?.employees ??
            raw?.Employees ??
            [];

        this.employees = records.map(employee =>
          this.mapEmployee(employee)
        );

        this.totalRecords =
          result?.totalRecords ??
          result?.TotalRecords ??
          raw?.totalRecords ??
          raw?.TotalRecords ??
          this.employees.length;

        this.apiTotalPages =
          result?.totalPages ??
          result?.TotalPages ??
          raw?.totalPages ??
          raw?.TotalPages ??
          Math.max(
            1,
            Math.ceil(this.totalRecords / this.pageSize)
          );

        this.loading = false;
      },

      error: error => {

        console.error('GetAllEmployees API error:', error);

        this.pageError =
          error?.error?.message ||
          'Unable to load employees. Please try again.';

        this.loading = false;
      }
    });
  }

  // =====================================================
  // GET ACTIVE EMPLOYEES API
  // GET /api/Employee/GetActiveEmployees
  // =====================================================

  loadActiveEmployees(): void {

    this.loading = true;
    this.pageError = '';

    this.employeeService.getActiveEmployees().subscribe({

      next: response => {

        const raw: any = response;
        const result = raw?.data ?? raw;

        const records: any[] = Array.isArray(result)
          ? result
          : result?.employees ??
            result?.Employees ??
            [];

        this.employees = records.map(employee =>
          this.mapEmployee(employee)
        );

        this.totalRecords = this.employees.length;

        this.apiTotalPages = Math.max(
          1,
          Math.ceil(this.totalRecords / this.pageSize)
        );

        this.currentPage = 1;
        this.loading = false;
      },

      error: error => {

        console.error('GetActiveEmployees API error:', error);

        this.pageError =
          error?.error?.message ||
          'Unable to load active employees.';

        this.loading = false;
      }
    });
  }

  // =====================================================
  // FILTER CHANGE
  // =====================================================

  onFilterChange(): void {

    this.currentPage = 1;
    this.loadEmployees();
  }

  // =====================================================
  // OPEN ADD EMPLOYEE
  // =====================================================

  openAdd(): void {

    this.modalMode = 'add';

    this.form = this.emptyEmployee();

    this.selectedEmployee = null;

    this.pageError = '';

    this.showForm = true;
  }

  // =====================================================
  // GET EMPLOYEE BY ID
  // GET /api/Employee/GetEmployee/{id}
  // =====================================================

  private loadEmployeeDetails(
    id: number,
    mode: 'edit' | 'view'
  ): void {

    this.employeeService.getEmployeeById(id).subscribe({

      next: response => {

        const raw: any = response;
        const result = raw?.data ?? raw;

        if (!result || Array.isArray(result)) {
          return;
        }

        this.form = this.mapEmployee(result);
      },

      error: error => {

        console.error('GetEmployee API error:', error);

        this.pageError =
          error?.error?.message ||
          'Unable to retrieve employee details.';
      }
    });
  }

  // =====================================================
  // OPEN EDIT
  // =====================================================

  openEdit(employee: EmployeeRecord): void {

    this.modalMode = 'edit';

    this.form = { ...employee };

    this.selectedEmployee = employee;

    this.pageError = '';

    this.showForm = true;

    this.loadEmployeeDetails(employee.id, 'edit');
  }

  // =====================================================
  // OPEN VIEW
  // =====================================================

  openView(employee: EmployeeRecord): void {

    this.modalMode = 'view';

    this.form = { ...employee };

    this.selectedEmployee = employee;

    this.pageError = '';

    this.showForm = true;

    this.loadEmployeeDetails(employee.id, 'view');
  }

  // =====================================================
  // CLOSE FORM
  // =====================================================

  closeForm(): void {

    this.showForm = false;

    this.selectedEmployee = null;
  }

  // =====================================================
  // CONVERT FORM TO API REQUEST
  // =====================================================

  private getEmployeeRequest() {

    return {
      employee_Name: this.form.name.trim(),

      designation: this.form.designation.trim(),

      department: this.form.department.trim(),

      branch: this.form.branch.trim() || null,

      mobile: this.form.mobile.trim() || null,

      email: this.form.email.trim() || null,

      is_Active: this.form.active,

      date_Of_Joining: this.form.date_Of_Joining || null,

      address: this.form.address.trim() || null,

      remarks: this.form.remarks.trim() || null,

      profile_Photo: this.form.profile_Photo || null
    };
  }

  // =====================================================
  // SAVE EMPLOYEE API
  // POST /api/Employee/SaveEmployee
  // =====================================================

  saveEmployee(): void {

    if (
      !this.form.name.trim() ||
      !this.form.department.trim() ||
      !this.form.designation.trim()
    ) {

      this.pageError =
        'Employee name, designation and department are required.';

      return;
    }

    this.isSaving = true;

    this.pageError = '';
    this.successMessage = '';

    const isEdit = this.modalMode === 'edit';

    const request = this.getEmployeeRequest();

    const request$ = isEdit
      ? this.employeeService.updateEmployee(this.form.id, request)
      : this.employeeService.saveEmployee(request);

    request$.subscribe({

      next: (response: any) => {

        if (response?.success === false) {

          this.pageError =
            response.message || 'Unable to save employee.';

          this.isSaving = false;

          return;
        }

        this.successMessage = isEdit
          ? 'Employee updated successfully.'
          : 'Employee created successfully.';

        this.isSaving = false;

        this.closeForm();

        if (!isEdit) {
          this.currentPage = 1;
        }

        this.loadEmployees();
      },

      error: error => {

        console.error('SaveEmployee API error:', error);

        this.pageError =
          error?.error?.message ||
          'Unable to save employee. Please try again.';

        this.isSaving = false;
      }
    });
  }

  // =====================================================
  // DELETE EMPLOYEE API
  // GET /api/Employee/DeleteEmployee/{id}
  // =====================================================

  deleteEmployee(employee: EmployeeRecord): void {

    if (!confirm(
      `Delete ${employee.name} (${employee.employeeId})?`
    )) {
      return;
    }

    this.isDeleting = true;

    this.pageError = '';

    this.employeeService.deleteEmployee(employee.id).subscribe({

      next: (response: any) => {

        if (response?.success === false) {

          this.pageError =
            response.message || 'Unable to delete employee.';

          this.isDeleting = false;

          return;
        }

        this.successMessage = 'Employee deleted successfully.';

        this.isDeleting = false;

        if (
          this.employees.length === 1 &&
          this.currentPage > 1
        ) {
          this.currentPage--;
        }

        this.loadEmployees();
      },

      error: error => {

        console.error('DeleteEmployee API error:', error);

        this.pageError =
          error?.error?.message ||
          'Unable to delete employee. Please try again.';

        this.isDeleting = false;
      }
    });
  }

  // =====================================================
  // ACTIVE / INACTIVE STATUS
  // Uses UpdateEmployee API
  // =====================================================

  toggleStatus(employee: EmployeeRecord): void {

    const newStatus = !employee.active;

    const request = {

      employee_Name: employee.name,

      designation: employee.designation,

      department: employee.department,

      branch: employee.branch || null,

      mobile: employee.mobile || null,

      email: employee.email || null,

      is_Active: newStatus,

      date_Of_Joining: employee.date_Of_Joining || null,

      address: employee.address || null,

      remarks: employee.remarks || null,

      profile_Photo: employee.profile_Photo || null
    };

    this.employeeService.updateEmployee(
      employee.id,
      request
    ).subscribe({

      next: (response: any) => {

        if (response?.success === false) {

          this.pageError =
            response.message || 'Unable to update employee status.';

          return;
        }

        this.successMessage =
          'Employee status updated successfully.';

        this.loadEmployees();
      },

      error: error => {

        console.error('Update employee status API error:', error);

        this.pageError =
          error?.error?.message ||
          'Unable to update employee status.';
      }
    });
  }

  // =====================================================
  // PAGINATION
  // =====================================================

  changePage(page: number): void {

    if (
      page >= 1 &&
      page <= this.totalPages &&
      page !== this.currentPage
    ) {

      this.currentPage = page;

      this.loadEmployees();
    }
  }

  // =====================================================
  // EXPORT CSV
  // =====================================================

  exportExcel(): void {

    const headers = [
      'Employee ID',
      'Name',
      'Designation',
      'Department',
      'Branch',
      'Mobile',
      'Email',
      'Status'
    ];

    const rows = this.filteredEmployees.map(employee => [

      employee.employeeId,

      employee.name,

      employee.designation,

      employee.department,

      employee.branch,

      employee.mobile,

      employee.email,

      employee.active ? 'Active' : 'Inactive'
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(value =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(','))
      .join('\r\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;

    link.download = 'employees.csv';

    link.click();

    URL.revokeObjectURL(url);
  }

  // =====================================================
  // PRINT
  // =====================================================

  exportPdf(): void {
    window.print();
  }

  // =====================================================
  // IMPORT EXCEL
  // =====================================================

  importFile(event: Event): void {

    const input = event.target as HTMLInputElement;

    const file = input.files?.[0];

    if (file) {

      alert(
        `Selected "${file.name}". Excel import will be connected next.`
      );

      input.value = '';
    }
  }
}
