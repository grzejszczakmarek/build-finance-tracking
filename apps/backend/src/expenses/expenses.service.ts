import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExpenseEntity } from './entities/expense.entity';
import { ProjectsService } from '../projects/projects.service';
import { CategoriesService } from '../categories/categories.service';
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
    private projectsService: ProjectsService,
    private categoriesService: CategoriesService,
  ) {}

  async createExpense(
    projectId: string,
    createExpenseDto: CreateExpenseDto,
    userId: string,
  ): Promise<ExpenseResponseDto> {
    await this.projectsService.getProjectById(projectId, userId);

    if (createExpenseDto.amount <= 0) {
      throw new AppException(
        ErrorCode.EXPENSE_INVALID_DATE,
        HttpStatus.BAD_REQUEST,
      );
    }

    const expenseDate = new Date(createExpenseDto.date);
    if (isNaN(expenseDate.getTime())) {
      throw new AppException(
        ErrorCode.EXPENSE_INVALID_DATE,
        HttpStatus.BAD_REQUEST,
      );
    }

    const categoryId = createExpenseDto.categoryId || undefined;
    if (categoryId) {
      const category = await this.categoriesService.findCategoryInProject(
        categoryId,
        projectId,
      );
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

  async getProjectExpenses(
    projectId: string,
    userId: string,
  ): Promise<ExpenseResponseDto[]> {
    await this.projectsService.getProjectById(projectId, userId);

    const expenses = await this.expenseRepository.find({
      where: { projectId },
      relations: ['category'],
      order: { date: 'DESC' },
    });

    return expenses.map((expense) => this.mapEntityToDto(expense));
  }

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

    if (updateExpenseDto.amount !== undefined && updateExpenseDto.amount <= 0) {
      throw new AppException(
        ErrorCode.EXPENSE_INVALID_DATE,
        HttpStatus.BAD_REQUEST,
      );
    }

    if (updateExpenseDto.date) {
      const newDate = new Date(updateExpenseDto.date);
      if (isNaN(newDate.getTime())) {
        throw new AppException(
          ErrorCode.EXPENSE_INVALID_DATE,
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    if (
      updateExpenseDto.status &&
      !['recorded', 'verified', 'disputed'].includes(updateExpenseDto.status)
    ) {
      throw new AppException(
        ErrorCode.EXPENSE_INVALID_DATE,
        HttpStatus.BAD_REQUEST,
      );
    }

    const updateCategoryId = updateExpenseDto.categoryId || undefined;
    if (updateCategoryId) {
      const category = await this.categoriesService.findCategoryInProject(
        updateCategoryId,
        expense.projectId,
      );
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

  async getExpensesByDateRange(
    projectId: string,
    startDate: Date,
    endDate: Date,
    userId: string,
  ): Promise<ExpenseResponseDto[]> {
    await this.projectsService.getProjectById(projectId, userId);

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

  async getProjectTotalSpent(projectId: string, userId: string): Promise<number> {
    await this.projectsService.getProjectById(projectId, userId);

    const expenses = await this.expenseRepository.find({
      where: { projectId },
    });

    return expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  }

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
