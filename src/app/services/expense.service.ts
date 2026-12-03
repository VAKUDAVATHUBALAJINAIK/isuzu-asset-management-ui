
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Expense {
  expense_No?: string;
  expense_Date: string;
  category: string;
  paid_To: string;
  amount: number;
  payment_Mode: string;
  remarks?: string | null;
}

export interface ExpenseApiResponse<T> {
  status: boolean;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {

  private apiUrl = `${environment.apiUrl}/Expense`;

  constructor(private http: HttpClient) {}

  // GET ALL EXPENSES
  GetAllExpenses(): Observable<ExpenseApiResponse<Expense[]>> {
    return this.http.get<ExpenseApiResponse<Expense[]>>(
      `${this.apiUrl}/GetAllExpenses`
    );
  }

  // SAVE EXPENSE
  SaveExpense(expense: Expense): Observable<ExpenseApiResponse<any>> {
    return this.http.post<ExpenseApiResponse<any>>(
      `${this.apiUrl}/SaveExpense`,
      expense
    );
  }

  // GET EXPENSE BY ID
  GetExpenseById(expenseNo: string): Observable<ExpenseApiResponse<Expense>> {
    return this.http.get<ExpenseApiResponse<Expense>>(
      `${this.apiUrl}/GetExpenseById/${encodeURIComponent(expenseNo)}`
    );
  }

  // UPDATE EXPENSE
  UpdateExpense(
    expenseNo: string,
    expense: Expense
  ): Observable<ExpenseApiResponse<any>> {
    return this.http.post<ExpenseApiResponse<any>>(
      `${this.apiUrl}/UpdateExpense/${encodeURIComponent(expenseNo)}`,
      expense
    );
  }

  // DELETE EXPENSE
  DeleteExpense(expenseNo: string): Observable<ExpenseApiResponse<any>> {
    return this.http.get<ExpenseApiResponse<any>>(
      `${this.apiUrl}/DeleteExpense/${encodeURIComponent(expenseNo)}`
    );
  }
}
