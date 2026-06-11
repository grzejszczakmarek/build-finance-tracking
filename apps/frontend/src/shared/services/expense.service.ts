import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ArchitectureService } from './architecture.service';
import { Expense, CreateExpenseRequest, UpdateExpenseRequest } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {
  constructor(
    private api: ApiService,
    private archService: ArchitectureService,
  ) {}

  private prefix(): string {
    return `/${this.archService.architecture()}/expenses`;
  }

  getExpenses(projectId: string): Observable<Expense[]> {
    return this.api.get<Expense[]>(`${this.prefix()}/project/${projectId}`);
  }

  getExpense(expenseId: string): Observable<Expense> {
    return this.api.get<Expense>(`${this.prefix()}/${expenseId}`);
  }

  createExpense(projectId: string, data: Omit<CreateExpenseRequest, 'projectId'>): Observable<Expense> {
    return this.api.post<Expense>(`${this.prefix()}/${projectId}`, data);
  }

  updateExpense(expenseId: string, data: UpdateExpenseRequest): Observable<Expense> {
    return this.api.put<Expense>(`${this.prefix()}/${expenseId}`, data);
  }

  deleteExpense(expenseId: string): Observable<void> {
    return this.api.delete<void>(`${this.prefix()}/${expenseId}`);
  }
}
