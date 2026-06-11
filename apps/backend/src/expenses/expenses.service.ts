import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExpenseEntity } from './entities/expense.entity';
import { ProjectEntity } from '../projects/entities/project.entity';
import { CategoryEntity } from '../categories/entities/category.entity';
import {
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto,
} from './dtos/expense.dto';
import { AppException } from '../common/exceptions/app.exception';
import { ErrorCode } from '../common/exceptions/error-codes.enum';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(ExpenseEntity)
    private expenseRepository: Repository<ExpenseEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
    @InjectRepository(CategoryEntity)
    private categoryRepository: Repository<CategoryEntity>,
  ) {}

  /**
   * Create a new expense
   */
  async createExpense(
    projectId: string,
    createExpenseDto: CreateExpenseDto,
    userId: string,
  ): Promise<ExpenseResponseDto> {
    // Verify project exists and belongs to user
    const project = await this.projectRepository.findOne({
      where: { id: projectId, userId },
    });

    if (!project) {
      throw new AppException(
        ErrorCode.PROJECT_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    // Validate expense amount
    if (createExpenseDto.amount <= 0) {
      throw new AppException(
        ErrorCode.EXPENSE_INVALID_DATE,
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate expense date
    const expenseDate = new Date(createExpenseDto.date);
    if (isNaN(expenseDate.getTime())) {
      throw new AppException(
        ErrorCode.EXPENSE_INVALID_DATE,
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate category if provided
    const categoryId = createExpenseDto.categoryId || undefined;
    if (categoryId) {
      const category = await this.categoryRepository.findOne({
        where: { id: categoryId, projectId },
      });
      if (!category) {
        throw new AppException(
          ErrorCode.CATEGORY_NOT_FOUND,
          HttpStatus.NOT_FOUND,
        );
      }
    }

    const expenseData: any = {
      projectId,
      amount: createExpenseDto.amount,
      description: createExpenseDto.description,
      date: expenseDate,
      vendor: createExpenseDto.vendor,
      receiptUrl: createExpenseDto.receiptUrl,
      status: 'recorded',
    };
    if (categoryId) {
      expenseData.categoryId = categoryId;
    }
    const expense = this.expenseRepository.create(expenseData as ExpenseEntity);

    const savedExpense = await this.expenseRepository.save(expense) as ExpenseEntity;
    const loadedExpense = await this.expenseRepository.findOne({
      where: { id: savedExpense.id },
      relations: ['category'],
    });
    return this.mapEntityToDto(loadedExpense!);
  }

  /**
   * Get all expenses for a project
   */
  async getProjectExpenses(
    projectId: string,
    userId: string,
  ): Promise<ExpenseResponseDto[]> {
    // Verify project belongs to user
    const project = await this.projectRepository.findOne({
      where: { id: projectId, userId },
    });

    if (!project) {
      throw new AppException(
        ErrorCode.PROJECT_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    const expenses = await this.expenseRepository.find({
      where: { projectId },
      relations: ['category'],
      order: { date: 'DESC' },
    });

    return expenses.map((expense) => this.mapEntityToDto(expense));
  }

  /**
   * Get expense by ID
   */
  async getExpenseById(id: string, userId: string): Promise<ExpenseResponseDto> {
    const expense = await this.expenseRepository.findOne({
      where: { id },
      relations: ['project', 'category'],
    });

    if (!expense || expense.project.userId !== userId) {
      throw new AppException(
        ErrorCode.EXPENSE_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    return this.mapEntityToDto(expense);
  }

  /**
   * Update expense
   */
  async updateExpense(
    id: string,
    updateExpenseDto: UpdateExpenseDto,
    userId: string,
  ): Promise<ExpenseResponseDto> {
    const expense = await this.expenseRepository.findOne({
      where: { id },
      relations: ['project'],
    });

    if (!expense || expense.project.userId !== userId) {
      throw new AppException(
        ErrorCode.EXPENSE_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    // Validate amount if provided
    if (updateExpenseDto.amount !== undefined && updateExpenseDto.amount <= 0) {
      throw new AppException(
        ErrorCode.EXPENSE_INVALID_DATE,
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate date if provided
    if (updateExpenseDto.date) {
      const newDate = new Date(updateExpenseDto.date);
      if (isNaN(newDate.getTime())) {
        throw new AppException(
          ErrorCode.EXPENSE_INVALID_DATE,
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    // Validate status if provided
    if (
      updateExpenseDto.status &&
      !['recorded', 'verified', 'disputed'].includes(updateExpenseDto.status)
    ) {
      throw new AppException(
        ErrorCode.EXPENSE_INVALID_DATE,
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate category if provided
    const updateCategoryId = updateExpenseDto.categoryId || undefined;
    if (updateCategoryId) {
      const category = await this.categoryRepository.findOne({
        where: { id: updateCategoryId, projectId: expense.projectId },
      });
      if (!category) {
        throw new AppException(
          ErrorCode.CATEGORY_NOT_FOUND,
          HttpStatus.NOT_FOUND,
        );
      }
    }

    Object.assign(expense, { ...updateExpenseDto, categoryId: updateCategoryId });
    const updatedExpense = await this.expenseRepository.save(expense);
    return this.mapEntityToDto(updatedExpense);
  }

  /**
   * Delete expense
   */
  async deleteExpense(id: string, userId: string): Promise<void> {
    const expense = await this.expenseRepository.findOne({
      where: { id },
      relations: ['project'],
    });

    if (!expense || expense.project.userId !== userId) {
      throw new AppException(
        ErrorCode.EXPENSE_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    try {
      await this.expenseRepository.remove(expense);
    } catch (error) {
      throw new AppException(
        ErrorCode.EXPENSE_DELETE_ERROR,
        HttpStatus.INTERNAL_SERVER_ERROR,
        { details: (error as any).message },
      );
    }
  }

  /**
   * Get expenses by date range
   */
  async getExpensesByDateRange(
    projectId: string,
    startDate: Date,
    endDate: Date,
    userId: string,
  ): Promise<ExpenseResponseDto[]> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId, userId },
    });

    if (!project) {
      throw new AppException(
        ErrorCode.PROJECT_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    const expenses = await this.expenseRepository.find({
      where: { projectId },
      relations: ['category'],
      order: { date: 'DESC' },
    });

    return expenses
      .filter(
        (expense) =>
          new Date(expense.date) >= startDate && new Date(expense.date) <= endDate,
      )
      .map((expense) => this.mapEntityToDto(expense));
  }

  /**
   * Get total spent for a project
   */
  async getProjectTotalSpent(projectId: string, userId: string): Promise<number> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId, userId },
    });

    if (!project) {
      throw new AppException(
        ErrorCode.PROJECT_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    const expenses = await this.expenseRepository.find({
      where: { projectId },
    });

    return expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  }

  /**
   * Map entity to DTO
   */
  private mapEntityToDto(expense: ExpenseEntity): ExpenseResponseDto {
    return {
      id: expense.id,
      projectId: expense.projectId,
      categoryId: expense.categoryId,
      categoryName: expense.category?.name,
      amount: Number(expense.amount),
      description: expense.description,
      date: expense.date,
      vendor: expense.vendor,
      receiptUrl: expense.receiptUrl,
      status: expense.status,
      createdAt: expense.createdAt,
      updatedAt: expense.updatedAt,
    };
  }
}
