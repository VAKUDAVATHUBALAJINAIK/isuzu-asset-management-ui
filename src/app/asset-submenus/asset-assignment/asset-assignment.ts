
import { CommonModule, Location } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import {
  AssetAssignmentService,
  AssetAssignmentRequest
} from '../../services/asset-assignment.service';

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// =============================================
// EMPLOYEE MODEL
// =============================================

interface Employee {
  Employee_Id: number;
  Employee_Code: string;
  Employee_Name: string;
  Department: string;
}

// =============================================
// ASSET MODEL
// =============================================

interface Asset {
  Asset_Id: string;
  Asset_Name: string;
  Brand: string;
  Category: string;
  Status: string;
  Is_Active?: string;
  Asset_Image: string | null;
}

// =============================================
// SELECTED ASSET MODEL
// =============================================

interface SelectedAsset {
  assetId: string;
  condition: string;
}

// =============================================
// ASSIGNMENT ROW MODEL
// =============================================

interface AssignmentRow {
  Assignment_Id: number;
  Assignment_No: string;
  Assignment_Date: string;
  Employee_Id: number;
  Employee_Code: string;
  Employee_Name: string;
  Department: string;
  Assigned_By: string;
  Assignment_Status: string;
  Assignment_Detail_Id: number;
  Asset_Id: string;
  Asset_Name: string;
  Brand: string;
  Category: string;
  Asset_Image: string | null;
  Asset_Condition: string;
  Detail_Status: string;
  Status: string;
  Holder: string;
  Return_Date: string | null;
  Return_Condition: string | null;
  Return_Remarks: string | null;
}

// =============================================
// COMPONENT
// =============================================

@Component({
  selector: 'app-asset-assignment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './asset-assignment.html',
  styleUrl: './asset-assignment.scss'
})
export class AssetAssignment implements OnInit, OnDestroy {

  // =============================================
  // LIST
  // =============================================

  assignments: AssignmentRow[] = [];
  filteredAssignments: AssignmentRow[] = [];

  searchText = '';
  searchExpanded = false;

  pageNumber = 1;
  pageSize = 10;
  totalRecords = 0;
  totalPages = 0;

  loading = false;

  // =============================================
  // EXPORT
  // =============================================

  isExportingExcel = false;
  isExportingPdf = false;

  // =============================================
  // EMPLOYEES AND ASSETS
  // =============================================

  employees: Employee[] = [];
  assets: Asset[] = [];

  loadingEmployees = false;
  loadingAssets = false;

  // =============================================
  // FORM
  // =============================================

  showForm = false;
  isEditMode = false;
  isSaving = false;

  editingAssignmentId: number | null = null;
  editingAssignmentNo = '';

  assignmentDate = this.getTodayDate();
  employeeId: number | null = null;
  department = '';
  assignedBy = 'Admin';
  remarks = '';

  assetSearchText = '';
  selectedAssets: SelectedAsset[] = [];

  // =============================================
  // MESSAGES
  // =============================================

  successMessage = '';
  errorMessage = '';

  private successMessageTimer:
    ReturnType<typeof setTimeout> | null = null;

  // =============================================
  // CONSTRUCTOR
  // =============================================

  constructor(
    private assignmentService: AssetAssignmentService,
    private location: Location
  ) {}

  // =============================================
  // INITIALIZATION
  // =============================================

  ngOnInit(): void {
    this.loadAssignments();
    this.loadEmployees();
    this.loadAssets();
  }

  ngOnDestroy(): void {
    this.clearSuccessMessageTimer();
  }

  // =============================================
  // SUCCESS MESSAGE - 3 SECONDS
  // =============================================

  private showSuccessMessage(message: string): void {
    this.clearSuccessMessageTimer();

    this.errorMessage = '';
    this.successMessage = `✅ ${message}`;

    this.successMessageTimer = setTimeout(() => {
      this.successMessage = '';
      this.successMessageTimer = null;
    }, 3000);
  }

  private clearSuccessMessageTimer(): void {
    if (this.successMessageTimer) {
      clearTimeout(this.successMessageTimer);
      this.successMessageTimer = null;
    }
  }

  // =============================================
  // API RESPONSE HELPERS
  // =============================================

  private getResponseData(response: any): any {
    let data = response;

    // Handle common API response wrappers.
    for (let i = 0; i < 3; i++) {
      if (
        data &&
        typeof data === 'object' &&
        !Array.isArray(data) &&
        data.data !== undefined
      ) {
        data = data.data;
      } else {
        break;
      }
    }

    return data;
  }

  private isSuccessfulResponse(response: any): boolean {
    const candidates = [
      response,
      response?.data,
      response?.Data
    ];

    return candidates.some(item =>
      item?.success === true ||
      item?.Success === true
    );
  }

  private getResponseMessage(
    response: any,
    fallback: string
  ): string {
    return (
      response?.message ||
      response?.Message ||
      response?.data?.message ||
      response?.data?.Message ||
      response?.title ||
      fallback
    );
  }

  private getApiErrorMessage(
    error: any,
    fallback: string
  ): string {
    const body = error?.error;

    if (typeof body === 'string' && body.trim()) {
      return body;
    }

    if (body?.message) {
      return body.message;
    }

    if (body?.Message) {
      return body.Message;
    }

    if (body?.title) {
      return body.title;
    }

    // ASP.NET Core ModelState validation errors.
    if (body?.errors && typeof body.errors === 'object') {
      const validationMessages: string[] = [];

      Object.values(body.errors).forEach((value: any) => {
        if (Array.isArray(value)) {
          validationMessages.push(
            ...value.map(item => String(item))
          );
        } else if (value) {
          validationMessages.push(String(value));
        }
      });

      if (validationMessages.length) {
        return validationMessages.join(' ');
      }
    }

    if (error?.status === 0) {
      return 'Unable to connect to the API. Check that your backend is running.';
    }

    if (error?.status === 400) {
      return 'Invalid assignment information. Please check the form fields.';
    }

    if (error?.status === 404) {
      return 'The requested API endpoint was not found.';
    }

    if (error?.status === 409) {
      return 'This assignment conflicts with the current asset or employee status.';
    }

    if (error?.status >= 500) {
      return 'A server error occurred while processing the assignment. Check the backend error details.';
    }

    return fallback;
  }

  private extractArray(response: any): any[] {
    if (Array.isArray(response)) {
      return response;
    }

    const data = this.getResponseData(response);

    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(response?.employees)) {
      return response.employees;
    }

    if (Array.isArray(response?.assets)) {
      return response.assets;
    }

    if (Array.isArray(data?.employees)) {
      return data.employees;
    }

    if (Array.isArray(data?.Employees)) {
      return data.Employees;
    }

    if (Array.isArray(data?.assets)) {
      return data.assets;
    }

    if (Array.isArray(data?.Assets)) {
      return data.Assets;
    }

    if (Array.isArray(response?.result)) {
      return response.result;
    }

    return [];
  }

  // =============================================
  // BACK NAVIGATION
  // =============================================

  goBack(): void {
    this.location.back();
  }

  // =============================================
  // DATE
  // =============================================

  private getTodayDate(): string {
    const today = new Date();

    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');
  }

  // =============================================
  // LOAD ASSIGNMENTS
  // GET: api/AssetAssignment/GetAll
  // =============================================

  loadAssignments(): void {
    this.loading = true;

    this.assignmentService.getAll({
      searchText: this.searchText.trim(),
      pageNumber: this.pageNumber,
      pageSize: this.pageSize
    }).subscribe({

      next: response => {
        const data = this.getResponseData(response);

        const rows =
          data?.assignments ??
          data?.Assignments ??
          [];

        this.assignments = Array.isArray(rows)
          ? rows.map((item: any) => this.mapAssignment(item))
          : [];

        this.filteredAssignments = [...this.assignments];

        this.totalRecords = Number(
          data?.totalRecords ??
          data?.TotalRecords ??
          0
        );

        this.totalPages = Number(
          data?.totalPages ??
          data?.TotalPages ??
          0
        );

        this.pageNumber = Number(
          data?.pageNumber ??
          data?.PageNumber ??
          this.pageNumber
        );

        this.pageSize = Number(
          data?.pageSize ??
          data?.PageSize ??
          this.pageSize
        );

        this.loading = false;
      },

      error: error => {
        this.loading = false;

        this.errorMessage = this.getApiErrorMessage(
          error,
          'Unable to load asset assignments.'
        );
      }

    });
  }

  // =============================================
  // MAP ASSIGNMENT
  // =============================================

  private mapAssignment(item: any): AssignmentRow {
    return {
      Assignment_Id: Number(
        item.Assignment_Id ?? item.assignment_Id ?? 0
      ),

      Assignment_No:
        item.Assignment_No ?? item.assignment_No ?? '',

      Assignment_Date:
        item.Assignment_Date ?? item.assignment_Date ?? '',

      Employee_Id: Number(
        item.Employee_Id ?? item.employee_Id ?? 0
      ),

      Employee_Code:
        item.Employee_Code ?? item.employee_Code ?? '',

      Employee_Name:
        item.Employee_Name ?? item.employee_Name ?? '',

      Department:
        item.Department ?? item.department ?? '',

      Assigned_By:
        item.Assigned_By ?? item.assigned_By ?? '',

      Assignment_Status:
        item.Assignment_Status ?? item.assignment_Status ?? '',

      Assignment_Detail_Id: Number(
        item.Assignment_Detail_Id ??
        item.assignment_Detail_Id ?? 0
      ),

      Asset_Id:
        item.Asset_Id ?? item.asset_Id ?? '',

      Asset_Name:
        item.Asset_Name ?? item.asset_Name ?? '',

      Brand:
        item.Brand ?? item.brand ?? '',

      Category:
        item.Category ?? item.category ?? '',

      Asset_Image:
        item.Asset_Image ?? item.asset_Image ?? null,

      Asset_Condition:
        item.Asset_Condition ?? item.asset_Condition ?? '',

      Detail_Status:
        item.Detail_Status ?? item.detail_Status ?? '',

      Status:
        item.Status ?? item.status ?? '',

      Holder:
        item.Holder ?? item.holder ?? '',

      Return_Date:
        item.Return_Date ?? item.return_Date ?? null,

      Return_Condition:
        item.Return_Condition ?? item.return_Condition ?? null,

      Return_Remarks:
        item.Return_Remarks ?? item.return_Remarks ?? null
    };
  }

  // =============================================
  // SEARCH AND PAGINATION
  // =============================================

  toggleSearch(): void {
    this.searchExpanded = !this.searchExpanded;

    if (!this.searchExpanded && this.searchText.trim()) {
      this.searchText = '';
      this.searchAssignments();
    }
  }

  searchAssignments(): void {
    this.pageNumber = 1;
    this.loadAssignments();
  }

  clearSearch(): void {
    this.searchText = '';
    this.pageNumber = 1;
    this.loadAssignments();
  }

  changePage(page: number): void {
    if (page < 1 || (this.totalPages && page > this.totalPages)) {
      return;
    }

    this.pageNumber = page;
    this.loadAssignments();
  }

  changePageSize(): void {
    this.pageNumber = 1;
    this.loadAssignments();
  }

  get firstRecord(): number {
    return this.totalRecords === 0
      ? 0
      : (this.pageNumber - 1) * this.pageSize + 1;
  }

  get lastRecord(): number {
    return Math.min(
      this.pageNumber * this.pageSize,
      this.totalRecords
    );
  }

  // =============================================
  // EXPORT DATA
  // =============================================

  private async getAllAssignmentsForExport(): Promise<AssignmentRow[]> {
    const exportPageSize = 100;
    const allRows: AssignmentRow[] = [];

    const firstResponse = await firstValueFrom(
      this.assignmentService.getAll({
        searchText: this.searchText.trim(),
        pageNumber: 1,
        pageSize: exportPageSize
      })
    );

    const firstData = this.getResponseData(firstResponse);

    const firstRows =
      firstData?.assignments ??
      firstData?.Assignments ??
      [];

    allRows.push(
      ...firstRows.map((item: any) => this.mapAssignment(item))
    );

    const totalPages =
      Number(
        firstData?.totalPages ??
        firstData?.TotalPages ??
        0
      ) ||
      Math.ceil(
        Number(
          firstData?.totalRecords ??
          firstData?.TotalRecords ??
          allRows.length
        ) / exportPageSize
      );

    for (let page = 2; page <= totalPages; page++) {
      const response = await firstValueFrom(
        this.assignmentService.getAll({
          searchText: this.searchText.trim(),
          pageNumber: page,
          pageSize: exportPageSize
        })
      );

      const data = this.getResponseData(response);

      const rows =
        data?.assignments ??
        data?.Assignments ??
        [];

      allRows.push(
        ...rows.map((item: any) => this.mapAssignment(item))
      );
    }

    return allRows;
  }

  // =============================================
  // EXPORT EXCEL
  // =============================================

  async exportToExcel(): Promise<void> {
    this.isExportingExcel = true;
    this.clearMessages();

    try {
      const rows = await this.getAllAssignmentsForExport();

      if (!rows.length) {
        this.errorMessage =
          'No assignment records available to export.';
        return;
      }

      const excelData = rows.map(item => ({
        'Assignment No.': item.Assignment_No,
        'Assignment Date': this.formatDate(item.Assignment_Date),
        'Employee Code': item.Employee_Code,
        'Employee Name': item.Employee_Name,
        'Department': item.Department,
        'Assigned By': item.Assigned_By,
        'Asset ID': item.Asset_Id,
        'Asset Name': item.Asset_Name,
        'Brand': item.Brand,
        'Category': item.Category,
        'Asset Condition': item.Asset_Condition,
        'Assignment Status': item.Assignment_Status,
        'Asset Status': item.Detail_Status,
        'Return Date': item.Return_Date
          ? this.formatDate(item.Return_Date)
          : '',
        'Return Condition': item.Return_Condition ?? '',
        'Return Remarks': item.Return_Remarks ?? ''
      }));

      const worksheet = XLSX.utils.json_to_sheet(excelData);
      const workbook = XLSX.utils.book_new();

      worksheet['!cols'] = [
        { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 25 },
        { wch: 18 }, { wch: 18 }, { wch: 15 }, { wch: 25 },
        { wch: 18 }, { wch: 18 }, { wch: 16 }, { wch: 18 },
        { wch: 16 }, { wch: 16 }, { wch: 18 }, { wch: 30 }
      ];

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        'Asset Assignments'
      );

      XLSX.writeFile(
        workbook,
        `Asset_Assignments_${this.getTodayDate()}.xlsx`
      );

      this.showSuccessMessage(
        `${rows.length} assignment records exported to Excel successfully.`
      );

    } catch (error: any) {
      this.errorMessage = this.getApiErrorMessage(
        error,
        'Unable to export Excel file.'
      );
    } finally {
      this.isExportingExcel = false;
    }
  }

  // =============================================
  // EXPORT PDF
  // =============================================

  async exportToPdf(): Promise<void> {
    this.isExportingPdf = true;
    this.clearMessages();

    try {
      const rows = await this.getAllAssignmentsForExport();

      if (!rows.length) {
        this.errorMessage =
          'No assignment records available to export.';
        return;
      }

      const pdf = new jsPDF('landscape', 'mm', 'a4');

      pdf.setFontSize(16);
      pdf.text('Asset Assignment Report', 14, 15);

      pdf.setFontSize(9);
      pdf.text(
        `Generated: ${new Date().toLocaleString('en-IN')}`,
        14,
        22
      );

      if (this.searchText.trim()) {
        pdf.text(`Search: ${this.searchText.trim()}`, 14, 28);
      }

      autoTable(pdf, {
        startY: this.searchText.trim() ? 34 : 28,

        head: [[
          'Assignment No.',
          'Date',
          'Employee',
          'Asset ID',
          'Asset Name',
          'Department',
          'Assigned By',
          'Condition',
          'Status'
        ]],

        body: rows.map(item => [
          item.Assignment_No,
          this.formatDate(item.Assignment_Date),
          `${item.Employee_Code}\n${item.Employee_Name}`,
          item.Asset_Id,
          item.Asset_Name,
          item.Department,
          item.Assigned_By,
          item.Asset_Condition,
          item.Detail_Status
        ]),

        theme: 'grid',

        styles: {
          fontSize: 7,
          cellPadding: 2.5,
          overflow: 'linebreak'
        },

        headStyles: {
          fillColor: [37, 41, 26],
          textColor: 255,
          fontStyle: 'bold'
        },

        margin: {
          left: 10,
          right: 10
        }
      });

      pdf.save(
        `Asset_Assignments_${this.getTodayDate()}.pdf`
      );

      this.showSuccessMessage(
        `${rows.length} assignment records exported to PDF successfully.`
      );

    } catch (error: any) {
      this.errorMessage = this.getApiErrorMessage(
        error,
        'Unable to export PDF file.'
      );
    } finally {
      this.isExportingPdf = false;
    }
  }

  // =============================================
  // LOAD EMPLOYEES
  // =============================================

  loadEmployees(): void {
    this.loadingEmployees = true;

    this.assignmentService.getEmployees().subscribe({

      next: response => {
        const rows = this.extractArray(response);

        this.employees = rows.map((item: any) => ({
          Employee_Id: Number(
            item.Employee_Id ?? item.employee_Id
          ),

          Employee_Code:
            item.Employee_Code ?? item.employee_Code ?? '',

          Employee_Name:
            item.Employee_Name ?? item.employee_Name ?? '',

          Department:
            item.Department ?? item.department ?? ''
        }));

        this.loadingEmployees = false;
      },

      error: error => {
        this.loadingEmployees = false;

        this.errorMessage = this.getApiErrorMessage(
          error,
          'Unable to load employees.'
        );
      }

    });
  }

  // =============================================
  // EMPLOYEE CHANGE
  // =============================================

  onEmployeeChange(): void {
    const employee = this.employees.find(
      item => item.Employee_Id === Number(this.employeeId)
    );

    this.department = employee?.Department ?? '';
  }

  // =============================================
  // LOAD AVAILABLE ASSETS
  // =============================================

  loadAssets(): void {
    this.loadingAssets = true;

    this.assignmentService.getAvailableAssets().subscribe({

      next: response => {
        const rows = this.extractArray(response);

        this.assets = rows.map((item: any) => ({
          Asset_Id:
            item.Asset_Id ?? item.asset_Id ?? item.assetId ?? '',

          Asset_Name:
            item.Asset_Name ?? item.asset_Name ?? '',

          Brand:
            item.Brand ?? item.brand ?? '',

          Category:
            item.Category ?? item.category ?? '',

          Status:
            item.Status ?? item.status ?? '',

          Is_Active:
            item.Is_Active ?? item.is_Active ?? 'Active',

          Asset_Image:
            item.Asset_Image ?? item.asset_Image ?? null

        })).filter((asset: Asset) =>
          String(asset.Is_Active ?? 'Active').toLowerCase() === 'active' &&
          ['new', 'available'].includes(
            String(asset.Status).toLowerCase()
          )
        );

        this.loadingAssets = false;
      },

      error: error => {
        this.loadingAssets = false;

        this.errorMessage = this.getApiErrorMessage(
          error,
          'Unable to load available assets.'
        );
      }

    });
  }

  // =============================================
  // NEW ASSIGNMENT
  // =============================================

  openNewForm(): void {
    if (this.isSaving) {
      return;
    }

    this.resetForm();

    this.isEditMode = false;
    this.editingAssignmentId = null;
    this.editingAssignmentNo = '';

    this.showForm = true;

    this.clearMessages();
  }

  // =============================================
  // CLOSE FORM
  // =============================================

  closeForm(): void {
    if (this.isSaving) {
      return;
    }

    this.showForm = false;

    this.resetForm();
    this.clearMessages();
  }

  // =============================================
  // RESET FORM
  // =============================================

  resetForm(): void {
    this.assignmentDate = this.getTodayDate();

    this.employeeId = null;
    this.department = '';

    this.assignedBy = 'Admin';
    this.remarks = '';

    this.assetSearchText = '';
    this.selectedAssets = [];
  }

  // =============================================
  // FILTERED ASSETS
  // =============================================

  get filteredAssets(): Asset[] {
    const search = this.assetSearchText.trim().toLowerCase();

    return this.assets.filter(asset => {
      const selected = this.isAssetSelected(asset.Asset_Id);

      const matches =
        !search ||
        String(asset.Asset_Id).toLowerCase().includes(search) ||
        String(asset.Asset_Name).toLowerCase().includes(search) ||
        String(asset.Brand).toLowerCase().includes(search) ||
        String(asset.Category).toLowerCase().includes(search);

      return !selected && matches;
    });
  }

  // =============================================
  // CHECK SELECTED ASSET
  // =============================================

  isAssetSelected(assetId: string): boolean {
    return this.selectedAssets.some(
      item => item.assetId === assetId
    );
  }

  // =============================================
  // SELECT / UNSELECT ASSET
  // =============================================

  toggleAsset(asset: Asset): void {
    if (this.isSaving) {
      return;
    }

    const index = this.selectedAssets.findIndex(
      item => item.assetId === asset.Asset_Id
    );

    if (index >= 0) {
      this.selectedAssets.splice(index, 1);
    } else {
      this.selectedAssets.push({
        assetId: asset.Asset_Id,
        condition: 'New'
      });
    }
  }

  // =============================================
  // REMOVE ASSET
  // =============================================

  removeAsset(assetId: string): void {
    if (this.isSaving) {
      return;
    }

    this.selectedAssets = this.selectedAssets.filter(
      item => item.assetId !== assetId
    );
  }

  // =============================================
  // GET ASSET
  // =============================================

  getAsset(assetId: string): Asset | undefined {
    return this.assets.find(
      item => item.Asset_Id === assetId
    );
  }

  // =============================================
  // RESOLVE IMAGE
  // =============================================

  resolveImageUrl(image: string | null): string {
    if (!image) {
      return 'assets/images/no-image.png';
    }

    if (
      image.startsWith('data:image') ||
      image.startsWith('http://') ||
      image.startsWith('https://') ||
      image.startsWith('/')
    ) {
      return image;
    }

    return `data:image/jpeg;base64,${image}`;
  }

  // =============================================
  // VALIDATE ASSIGNMENT FORM
  // =============================================

  private validateAssignmentForm(): string | null {
    if (!this.assignmentDate) {
      return 'Please select assignment date.';
    }

    // Validate date format and prevent invalid dates.
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(this.assignmentDate)) {
      return 'Please select a valid assignment date.';
    }

    const parsedDate = new Date(
      `${this.assignmentDate}T00:00:00`
    );

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Assignment date is invalid.';
    }

    const employeeId = Number(this.employeeId);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return 'Please select a valid employee.';
    }

    const employeeExists = this.employees.some(
      employee => employee.Employee_Id === employeeId
    );

    if (!employeeExists) {
      return 'Selected employee was not found. Please reload the employee list.';
    }

    if (!this.assignedBy || !this.assignedBy.trim()) {
      return 'Assigned By is required.';
    }

    if (!this.selectedAssets.length) {
      return 'Please select at least one asset.';
    }

    const allowedConditions = ['New', 'Good', 'Fair', 'Poor'];

    const selectedIds = new Set<string>();

    for (const item of this.selectedAssets) {
      const assetId = String(item.assetId ?? '').trim();

      if (!assetId) {
        return 'A selected asset has an invalid Asset ID.';
      }

      if (selectedIds.has(assetId)) {
        return `Asset ${assetId} has been selected more than once.`;
      }

      selectedIds.add(assetId);

      if (!allowedConditions.includes(item.condition)) {
        return `Please select a valid condition for asset ${assetId}.`;
      }

      // In edit mode, an already assigned asset may not be in
      // the available-assets dropdown. It is still allowed here.
      if (!this.isEditMode) {
        const assetExists = this.assets.some(
          asset => asset.Asset_Id === assetId
        );

        if (!assetExists) {
          return `Asset ${assetId} is no longer available. Please reload the asset list.`;
        }
      }
    }

    if (
      this.isEditMode &&
      (!this.editingAssignmentId || this.editingAssignmentId <= 0)
    ) {
      return 'Assignment ID is missing. Please close and reopen the edit form.';
    }

    return null;
  }

  // =============================================
  // SAVE / UPDATE ASSIGNMENT
  // POST: api/AssetAssignment/Save
  // POST: api/AssetAssignment/Update/{id}
  // =============================================

  saveAssignment(): void {

    // Prevent duplicate clicks / duplicate HTTP requests.
    if (this.isSaving) {
      return;
    }

    this.clearMessages();

    const validationError = this.validateAssignmentForm();

    if (validationError) {
      this.errorMessage = validationError;
      return;
    }

    // Build the payload using the exact property names
    // expected by the AssetAssignmentRequest interface.
    const payload: AssetAssignmentRequest = {
      assignment_Date: this.assignmentDate,
      employee_Id: Number(this.employeeId),
      assigned_By: this.assignedBy.trim(),
      remarks: this.remarks.trim() || null,

      assets: this.selectedAssets.map(item => ({
        assetId: String(item.assetId).trim(),
        condition: item.condition
      }))
    };

    // Set loading before making the HTTP request.
    this.isSaving = true;

    const updating =
      this.isEditMode &&
      this.editingAssignmentId !== null;

    const request = updating
      ? this.assignmentService.update(
          this.editingAssignmentId as number,
          payload
        )
      : this.assignmentService.save(payload);

    request.subscribe({

      next: response => {
        this.isSaving = false;

        if (!this.isSuccessfulResponse(response)) {
          this.errorMessage = this.getResponseMessage(
            response,
            'The API did not confirm that the assignment was saved.'
          );
          return;
        }

        const message = this.getResponseMessage(
          response,
          updating
            ? 'Asset assignment updated successfully.'
            : 'Asset assignment created successfully.'
        );

        // Show success for exactly 3 seconds.
        this.showSuccessMessage(message);

        // Close and reset the form only after API success.
        this.showForm = false;
        this.resetForm();

        this.isEditMode = false;
        this.editingAssignmentId = null;
        this.editingAssignmentNo = '';

        // Refresh list and available assets after saving.
        this.loadAssignments();
        this.loadAssets();
      },

      error: error => {
        this.isSaving = false;

        this.errorMessage = this.getApiErrorMessage(
          error,
          'Unable to save asset assignment.'
        );
      }

    });
  }

  // =============================================
  // EDIT ASSIGNMENT
  // =============================================

  editAssignment(row: AssignmentRow): void {

    if (this.isSaving) {
      return;
    }

    if (row.Assignment_Status !== 'Active') {
      this.errorMessage =
        'Only active assignments can be edited.';
      return;
    }

    this.clearMessages();

    this.assignmentService.getById(row.Assignment_Id)
      .subscribe({

        next: response => {
          const data = this.getResponseData(response);

          const header =
            data?.assignment ??
            data?.Assignment ??
            data?.header ??
            data?.Header;

          const details =
            data?.assets ??
            data?.Assets ??
            data?.details ??
            data?.Details ??
            [];

          if (!header) {
            this.errorMessage =
              'Assignment details were not returned by the API.';
            return;
          }

          this.isEditMode = true;

          this.editingAssignmentId = row.Assignment_Id;

          this.editingAssignmentNo =
            header.Assignment_No ??
            header.assignment_No ??
            row.Assignment_No;

          this.assignmentDate = String(
            header.Assignment_Date ??
            header.assignment_Date ??
            ''
          ).substring(0, 10);

          this.employeeId = Number(
            header.Employee_Id ??
            header.employee_Id
          );

          this.assignedBy =
            header.Assigned_By ??
            header.assigned_By ??
            'Admin';

          this.remarks =
            header.Remarks ??
            header.remarks ??
            '';

          this.onEmployeeChange();

          this.selectedAssets = details
            .filter((item: any) => {
              const status = String(
                item.Detail_Status ??
                item.detail_Status ??
                item.Assignment_Status ??
                item.assignment_Status ??
                ''
              ).toLowerCase();

              return status !== 'returned' &&
                     status !== 'cancelled';
            })
            .map((item: any) => ({
              assetId:
                item.Asset_Id ??
                item.asset_Id ??
                item.assetId ??
                '',

              condition:
                item.Asset_Condition ??
                item.asset_Condition ??
                'New'
            }))
            .filter((item: SelectedAsset) => !!item.assetId);

          this.showForm = true;
        },

        error: error => {
          this.errorMessage = this.getApiErrorMessage(
            error,
            'Unable to load assignment details.'
          );
        }

      });
  }

  // =============================================
  // DELETE ASSIGNMENT
  // =============================================

  deleteAssignment(row: AssignmentRow): void {

    if (this.isSaving) {
      return;
    }

    if (!confirm(
      `Are you sure you want to delete ${row.Assignment_No}?`
    )) {
      return;
    }

    this.clearMessages();

    this.assignmentService.delete(
      row.Assignment_Id,
      'Admin'
    ).subscribe({

      next: response => {
        if (this.isSuccessfulResponse(response)) {
          const message = this.getResponseMessage(
            response,
            `${row.Assignment_No} deleted successfully.`
          );

          this.showSuccessMessage(message);

          // If the deleted row was the only row on the page,
          // move to the previous page when possible.
          if (
            this.assignments.length === 1 &&
            this.pageNumber > 1
          ) {
            this.pageNumber--;
          }

          this.loadAssignments();
          this.loadAssets();

        } else {
          this.errorMessage = this.getResponseMessage(
            response,
            'Unable to delete assignment.'
          );
        }
      },

      error: error => {
        this.errorMessage = this.getApiErrorMessage(
          error,
          'Unable to delete assignment.'
        );
      }

    });
  }

  // =============================================
  // WHATSAPP MESSAGE
  // =============================================

  sendWhatsApp(row: AssignmentRow): void {

    this.assignmentService.getById(row.Assignment_Id)
      .subscribe({

        next: response => {
          const data = this.getResponseData(response);

          const header =
            data?.assignment ??
            data?.Assignment;

          const assets =
            data?.assets ??
            data?.Assets ??
            [];

          if (!header) {
            this.errorMessage =
              'Unable to retrieve assignment details.';
            return;
          }

          const lines = assets.map(
            (asset: any, index: number) =>
              `${index + 1}. ${asset.Asset_Id ?? asset.asset_Id} - ` +
              `${asset.Asset_Name ?? asset.asset_Name} | Condition: ` +
              `${asset.Asset_Condition ?? asset.asset_Condition}`
          );

          const message = [
            'ASSET ASSIGNMENT DETAILS',

            `Assignment No: ${
              header.Assignment_No ?? header.assignment_No
            }`,

            `Date: ${
              String(
                header.Assignment_Date ??
                header.assignment_Date ??
                ''
              ).substring(0, 10)
            }`,

            `Employee: ${
              header.Employee_Name ?? header.employee_Name
            }`,

            `Department: ${
              header.Department ?? header.department
            }`,

            `Assigned By: ${
              header.Assigned_By ?? header.assigned_By
            }`,

            '',
            'Assigned Assets:',
            ...lines

          ].join('\n');

          const url =
            `https://web.whatsapp.com/send?text=${encodeURIComponent(message)}`;

          window.open(
            url,
            '_blank',
            'noopener,noreferrer'
          );
        },

        error: error => {
          this.errorMessage = this.getApiErrorMessage(
            error,
            'Unable to prepare WhatsApp message.'
          );
        }

      });
  }

  // =============================================
  // FORMAT DATE
  // =============================================

  formatDate(date: string): string {
    if (!date) {
      return '-';
    }

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return date.substring(0, 10);
    }

    return value.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  // =============================================
  // CLEAR MESSAGES
  // =============================================

  clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
    this.clearSuccessMessageTimer();
  }

}
