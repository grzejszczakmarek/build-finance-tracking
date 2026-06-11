import { ExpenseResponseDto } from '../../dtos/expense.dto';

export interface CreateExpenseInput {
  projectId: string;
  amount: number;
  description: string;
  date: Date;
  vendor?: string;
  receiptUrl?: string;
  categoryId?: string;
}

export interface UpdateExpenseInput {
  amount?: number;
  description?: string;
  date?: Date;
  vendor?: string;
  receiptUrl?: string;
  categoryId?: string;
  status?: string;
}

export const CREATE_EXPENSE_USE_CASE = 'CREATE_EXPENSE_USE_CASE';
export const GET_EXPENSES_USE_CASE = 'GET_EXPENSES_USE_CASE';
export const GET_EXPENSE_BY_ID_USE_CASE = 'GET_EXPENSE_BY_ID_USE_CASE';
export const UPDATE_EXPENSE_USE_CASE = 'UPDATE_EXPENSE_USE_CASE';
export const DELETE_EXPENSE_USE_CASE = 'DELETE_EXPENSE_USE_CASE';
export const GET_EXPENSES_BY_DATE_RANGE_USE_CASE = 'GET_EXPENSES_BY_DATE_RANGE_USE_CASE';
export const GET_TOTAL_SPENT_USE_CASE = 'GET_TOTAL_SPENT_USE_CASE';

export interface ICreateExpenseUseCase {
  createExpense(input: CreateExpenseInput, userId: string): Promise<ExpenseResponseDto>;
}

export interface IGetExpensesUseCase {
  getProjectExpenses(projectId: string, userId: string): Promise<ExpenseResponseDto[]>;
}

export interface IGetExpenseByIdUseCase {
  getExpenseById(id: string, userId: string): Promise<ExpenseResponseDto>;
}

export interface IUpdateExpenseUseCase {
  updateExpense(id: string, input: UpdateExpenseInput, userId: string): Promise<ExpenseResponseDto>;
}

export interface IDeleteExpenseUseCase {
  deleteExpense(id: string, userId: string): Promise<void>;
}

export interface IGetExpensesByDateRangeUseCase {
  getExpensesByDateRange(
    projectId: string,
    startDate: Date,
    endDate: Date,
    userId: string,
  ): Promise<ExpenseResponseDto[]>;
}

export interface IGetTotalSpentUseCase {
  getTotalSpent(projectId: string, userId: string): Promise<number>;
}
