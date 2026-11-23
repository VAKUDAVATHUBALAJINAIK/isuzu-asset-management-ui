
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

// =============================================
// COMMON API RESPONSE
// =============================================

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

// =============================================
// EMPLOYEE MODEL
// =============================================

export interface AssignmentEmployee {
  employee_Id: number;
  employee_Code: string;
  employee_Name: string;
  department: string;
}

// =============================================
// AVAILABLE ASSET MODEL
// =============================================

export interface AvailableAsset {
  asset_Id: string;
  asset_Name: string;
  category: string;
  brand: string;
  department: string;
  cost?: number;
  book_Value?: number;
  status: string;
  asset_Image?: string | null;
}

// =============================================
// SELECTED ASSET MODEL
// =============================================

export interface SelectedAssignmentAsset {
  assetId: string;
  condition: string;
}

// =============================================
// SAVE / UPDATE REQUEST MODEL
// =============================================

export interface AssetAssignmentRequest {
  assignment_Date: string;
  employee_Id: number;
  assigned_By: string;
  remarks?: string | null;
  assets: SelectedAssignmentAsset[];
}

// =============================================
// RETURN ASSET REQUEST MODEL
// =============================================

export interface AssetAssignmentReturnRequest {
  assignment_Detail_Id: number;
  return_Date: string;
  return_Condition: string;
  return_Remarks?: string | null;
  performed_By: string;
}

// =============================================
// CANCEL ASSIGNMENT REQUEST MODEL
// =============================================

export interface AssetAssignmentCancelRequest {
  cancelled_By: string;
  cancellation_Reason: string;
}

// =============================================
// GET ALL PAGINATION REQUEST MODEL
// =============================================

export interface AssetAssignmentPaginationRequest {
  pageNumber?: number;
  pageSize?: number;
  searchText?: string;
}

// =============================================
// ASSET ASSIGNMENT SERVICE
// =============================================

@Injectable({
  providedIn: 'root'
})
export class AssetAssignmentService {

  private readonly apiUrl =
    `${environment.apiUrl}/AssetAssignment`;

  constructor(private http: HttpClient) {}


  // =============================================
  // 1. GET EMPLOYEES
  // GET: api/AssetAssignment/GetEmployees
  // =============================================

  getEmployees(): Observable<ApiResponse<AssignmentEmployee[]>> {

    return this.http.get<ApiResponse<AssignmentEmployee[]>>(
      `${this.apiUrl}/GetEmployees`
    );

  }


  // =============================================
  // 2. GET AVAILABLE ASSETS
  // GET: api/AssetAssignment/GetAvailableAssets
  // =============================================

  getAvailableAssets(): Observable<ApiResponse<AvailableAsset[]>> {

    return this.http.get<ApiResponse<AvailableAsset[]>>(
      `${this.apiUrl}/GetAvailableAssets`
    );

  }


  // =============================================
  // 3. GET ALL ASSIGNMENTS
  // GET: api/AssetAssignment/GetAll
  // =============================================

  getAll(
    request?: AssetAssignmentPaginationRequest
  ): Observable<ApiResponse<any>> {

    let params = new HttpParams();

    if (request?.pageNumber !== undefined) {
      params = params.set('PageNumber', request.pageNumber);
    }

    if (request?.pageSize !== undefined) {
      params = params.set('PageSize', request.pageSize);
    }

    if (request?.searchText) {
      params = params.set('SearchText', request.searchText);
    }

    return this.http.get<ApiResponse<any>>(
      `${this.apiUrl}/GetAll`,
      { params }
    );

  }


  // =============================================
  // 4. GET ASSIGNMENT BY ID
  // GET: api/AssetAssignment/GetById/{id}
  // =============================================

  getById(id: number): Observable<ApiResponse<any>> {

    return this.http.get<ApiResponse<any>>(
      `${this.apiUrl}/GetById/${id}`
    );

  }


  // =============================================
  // 5. SAVE ASSIGNMENT
  // POST: api/AssetAssignment/Save
  // =============================================

  save(
    request: AssetAssignmentRequest
  ): Observable<ApiResponse<any>> {

    return this.http.post<ApiResponse<any>>(
      `${this.apiUrl}/Save`,
      request
    );

  }


  // =============================================
  // 6. UPDATE ASSIGNMENT
  // POST: api/AssetAssignment/Update/{id}
  // =============================================

  update(
    id: number,
    request: AssetAssignmentRequest
  ): Observable<ApiResponse<any>> {

    return this.http.post<ApiResponse<any>>(
      `${this.apiUrl}/Update/${id}`,
      request
    );

  }


  // =============================================
  // 7. DELETE ASSIGNMENT
  // GET: api/AssetAssignment/Delete/{id}?Deleted_By=Admin
  // =============================================

  delete(
    id: number,
    deletedBy: string
  ): Observable<ApiResponse<any>> {

    const params = new HttpParams()
      .set('Deleted_By', deletedBy);

    return this.http.get<ApiResponse<any>>(
      `${this.apiUrl}/Delete/${id}`,
      { params }
    );

  }


  // =============================================
  // 8. RETURN ASSET
  // POST: api/AssetAssignment/Return
  // =============================================

  returnAsset(
    request: AssetAssignmentReturnRequest
  ): Observable<ApiResponse<any>> {

    return this.http.post<ApiResponse<any>>(
      `${this.apiUrl}/Return`,
      request
    );

  }


  // =============================================
  // 9. CANCEL ASSIGNMENT
  // POST: api/AssetAssignment/Cancel/{id}
  // =============================================

  cancel(
    id: number,
    request: AssetAssignmentCancelRequest
  ): Observable<ApiResponse<any>> {

    return this.http.post<ApiResponse<any>>(
      `${this.apiUrl}/Cancel/${id}`,
      request
    );

  }

}
