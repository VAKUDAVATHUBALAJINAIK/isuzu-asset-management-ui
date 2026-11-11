
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Employee {
  employee_Id?: number;
  employee_Code?: string;
  employee_Name: string;
  designation: string;
  department: string;
  branch?: string | null;
  mobile?: string | null;
  email?: string | null;
  is_Active: boolean;
  date_Of_Joining?: string | null;
  address?: string | null;
  remarks?: string | null;
  profile_Photo?: string | null;
  created_On?: string;
  updated_On?: string | null;
}

export interface EmployeePagedResponse {
  employees: Employee[];
  totalRecords: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface EmployeeApiResponse<T = unknown> {
  success?: boolean;
  message?: string;
  data?: T;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private readonly apiUrl = `${environment.apiUrl}/Employee`;

  constructor(private readonly http: HttpClient) {}

  // GET PAGINATED EMPLOYEES
  getAllEmployees(
    pageNumber = 1,
    pageSize = 8,
    searchText = '',
    department = '',
    isActive?: boolean
  ): Observable<EmployeePagedResponse | EmployeeApiResponse<EmployeePagedResponse> | Employee[]> {

    let params = new HttpParams()
      .set('PageNumber', pageNumber)
      .set('PageSize', pageSize);

    if (searchText.trim()) {
      params = params.set('SearchText', searchText.trim());
    }

    if (department.trim()) {
      params = params.set('Department', department.trim());
    }

    if (isActive !== undefined) {
      params = params.set('Is_Active', isActive);
    }

    return this.http.get<EmployeePagedResponse | EmployeeApiResponse<EmployeePagedResponse> | Employee[]>(
      `${this.apiUrl}/GetAllEmployees`,
      { params }
    );
  }

  // GET EMPLOYEE BY ID
  getEmployeeById(id: number): Observable<EmployeeApiResponse<Employee> | Employee> {
    return this.http.get<EmployeeApiResponse<Employee> | Employee>(
      `${this.apiUrl}/GetEmployee/${id}`
    );
  }

  // CREATE EMPLOYEE
  saveEmployee(employee: Employee): Observable<unknown> {
    return this.http.post(
      `${this.apiUrl}/SaveEmployee`,
      employee
    );
  }

  // UPDATE EMPLOYEE
  updateEmployee(id: number, employee: Employee): Observable<unknown> {
    return this.http.post(
      `${this.apiUrl}/UpdateEmployee/${id}`,
      employee
    );
  }

  // DELETE EMPLOYEE - existing backend GET route
  deleteEmployee(id: number): Observable<unknown> {
    return this.http.get(
      `${this.apiUrl}/DeleteEmployee/${id}`
    );
  }

  // GET ACTIVE EMPLOYEES
  getActiveEmployees(): Observable<EmployeeApiResponse<Employee[]> | Employee[]> {
    return this.http.get<EmployeeApiResponse<Employee[]> | Employee[]>(
      `${this.apiUrl}/GetActiveEmployees`
    );
  }
}
