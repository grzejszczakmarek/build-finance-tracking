import { Injectable, HttpStatus, Inject } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import {
  CreateExpenseInput,
  UpdateExpenseInput,
  ICreateExpenseUseCase,
  IGetExpensesUseCase,
  IGetExpenseByIdUseCase,
  IUpdateExpenseUseCase,
  IDeleteExpenseUseCase,
  IGetExpensesByDateRangeUseCase,
  IGetTotalSpentUseCase,
} from '../../ports/in/expense-use-cases';
import { IExpenseRepository } from '../../ports/out/expense-repository.port';
import { Expense } from '../../domain/expense';
import { Money } from '../../domain/money';
import { ExpenseResponseDto } from '../../dtos/expense.dto';
import { AppException } from '../../../../common/exceptions/app.exception';
import { ErrorCode } from '../../../../common/exceptions/error-codes.enum';

export const EXPENSE_REPOSITORY_PORT = 'EXPENSE_REPOSITORY_PORT';

@Injectable()
export class ExpenseService
  implements
    ICreateExpenseUseCase,
    IGetExpensesUseCase,
    IGetExpenseByIdUseCase,
    IUpdateExpenseUseCase,
    IDeleteExpenseUseCase,
    IGetExpensesByDateRangeUseCase,
    IGetTotalSpentUseCase
{
  constructor(
    @Inject(EXPENSE_REPOSITORY_PORT)
    private readonly expenseRepository: IExpenseRepository,
  ) {}

  async createExpense(input: CreateExpenseInput, userId: string): Promise<ExpenseResponseDto> {
    const expenseDate = new Date(input.date);
    if (isNaN(expenseDate.getTime())) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }
    if (input.amount <= 0) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }

    const expense = Expense.create(
      input.projectId,
      Money.of(input.amount),
      input.description,
      expenseDate,
      input.vendor || null,
      input.receiptUrl || null,
      input.categoryId || null,
      uuid(),
      new Date(),
    );

    const saved = await this.expenseRepository.save(expense);
    return this.toDto(saved);
  }

  async getProjectExpenses(projectId: string, userId: string): Promise<ExpenseResponseDto[]> {
    const expenses = await this.expenseRepository.findByProjectId(projectId);
    return expenses.map((e) => this.toDto(e));
  }

  async getExpenseById(id: string, userId: string): Promise<ExpenseResponseDto> {
    const expense = await this.expenseRepository.findById(id);
    if (!expense) {
      throw new AppException(ErrorCode.EXPENSE_NOT_FOUND, HttpStatus.NOT_FOUND);
    }
    return this.toDto(expense);
  }

  async updateExpense(
    id: string,
    input: UpdateExpenseInput,
    userId: string,
  ): Promise<ExpenseResponseDto> {
    const expense = await this.expenseRepository.findById(id);
    if (!expense) {
      throw new AppException(ErrorCode.EXPENSE_NOT_FOUND, HttpStatus.NOT_FOUND);
    }

    if (!expense.canBeModified()) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }

    if (input.amount !== undefined) {
      if (input.amount <= 0) {
        throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
      }
      expense.updateAmount(Money.of(input.amount));
    }

    if (input.description !== undefined) expense.description = input.description;
    if (input.vendor !== undefined) expense.vendor = input.vendor;
    if (input.receiptUrl !== undefined) expense.receiptUrl = input.receiptUrl;
    if (input.categoryId !== undefined) expense.categoryId = input.categoryId;

    if (input.status !== undefined) {
      if (input.status === 'verified') expense.markAsVerified();
      else if (input.status === 'disputed') expense.markAsDisputed();
    }

    const saved = await this.expenseRepository.save(expense);
    return this.toDto(saved);
  }

  async deleteExpense(id: string, userId: string): Promise<void> {
    const expense = await this.expenseRepository.findById(id);
    if (!expense) {
      throw new AppException(ErrorCode.EXPENSE_NOT_FOUND, HttpStatus.NOT_FOUND);
    }
    await this.expenseRepository.delete(expense);
  }

  async getExpensesByDateRange(
    projectId: string,
    startDate: Date,
    endDate: Date,
    userId: string,
  ): Promise<ExpenseResponseDto[]> {
    const expenses = await this.expenseRepository.findWithFilters({
      projectId,
      startDate,
      endDate,
    });
    return expenses.map((e) => this.toDto(e));
  }

  async getTotalSpent(projectId: string, userId: string): Promise<number> {
    return this.expenseRepository.sumByProjectId(projectId);
  }

  private toDto(e: Expense): ExpenseResponseDto {
    return {
      id: e.id,
      projectId: e.projectId,
      categoryId: e.categoryId ?? undefined,
      categoryName: e.categoryName ?? undefined,
      amount: e.amount.amount,
      description: e.description,
      date: e.date,
      vendor: e.vendor ?? '',
      receiptUrl: e.receiptUrl ?? '',
      status: e.status,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    };
  }
}
