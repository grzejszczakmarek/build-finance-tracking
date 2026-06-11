import { Expense } from '../../domain/expense';

export interface FindExpensesOptions {
  projectId: string;
  startDate?: Date;
  endDate?: Date;
}

export interface IExpenseRepository {
  save(expense: Expense): Promise<Expense>;
  findById(id: string): Promise<Expense | null>;
  findByProjectId(projectId: string): Promise<Expense[]>;
  findWithFilters(options: FindExpensesOptions): Promise<Expense[]>;
  delete(expense: Expense): Promise<void>;
  sumByProjectId(projectId: string): Promise<number>;
}
