import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Expense, CreateExpenseRequest, UpdateExpenseRequest } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {
  constructor(private api: ApiService) {}

  getExpenses(projectId: string): Observable<Expense[]> {
    return this.api.get<Expense[]>(`/expenses/project/${projectId}`);
  }

  getExpense(expenseId: string): Observable<Expense> {
    return this.api.get<Expense>(`/expenses/${expenseId}`);
  }

  createExpense(projectId: string, data: Omit<CreateExpenseRequest, 'projectId'>): Observable<Expense> {
    return this.api.post<Expense>(`/expenses/${projectId}`, data);
  }

  updateExpense(expenseId: string, data: UpdateExpenseRequest): Observable<Expense> {
    return this.api.put<Expense>(`/expenses/${expenseId}`, data);
  }

  deleteExpense(expenseId: string): Observable<void> {
    return this.api.delete<void>(`/expenses/${expenseId}`);
  }
}
