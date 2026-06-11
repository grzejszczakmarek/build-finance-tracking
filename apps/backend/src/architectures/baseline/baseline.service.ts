import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExpenseEntity } from '../../expenses/entities/expense.entity';
import { ProjectsService } from '../../projects/projects.service';
import { CategoriesService } from '../../categories/categories.service';
import {
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto,
} from './dtos/expense.dto';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../common/exceptions/error-codes.enum';

@Injectable()
export class BaselineService {
  constructor(
    @InjectRepository(ExpenseEntity)
    private readonly expenseRepository: Repository<ExpenseEntity>,
    private readonly projectsService: ProjectsService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async createExpense(
    projectId: string,
    dto: CreateExpenseDto,
    userId: string,
  ): Promise<ExpenseResponseDto> {
    await this.projectsService.getProjectById(projectId, userId);

    if (dto.amount <= 0) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }

    const expenseDate = new Date(dto.date);
    if (isNaN(expenseDate.getTime())) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }

    const categoryId = dto.categoryId || undefined;
    if (categoryId) {
      const category = await this.categoriesService.findCategoryInProject(
        categoryId,
        projectId,
      );
      if (!category) {
        throw new AppException(ErrorCode.CATEGORY_NOT_FOUND, HttpStatus.NOT_FOUND);
      }
    }

    const expense = this.expenseRepository.create({
      projectId,
      amount: dto.amount,
      description: dto.description,
      date: expenseDate,
      vendor: dto.vendor,
      receiptUrl: dto.receiptUrl,
      status: 'recorded',
      ...(categoryId && { categoryId }),
    } as ExpenseEntity);

    const saved = await this.expenseRepository.save(expense);
    const loaded = await this.expenseRepository.findOne({
      where: { id: saved.id },
      relations: ['category'],
    });
    return this.mapToDto(loaded!);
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

    return expenses.map((e) => this.mapToDto(e));
  }

  async getExpenseById(id: string, userId: string): Promise<ExpenseResponseDto> {
    const expense = await this.expenseRepository.findOne({
      where: { id },
      relations: ['project', 'category'],
    });

    if (!expense || expense.project.userId !== userId) {
      throw new AppException(ErrorCode.EXPENSE_NOT_FOUND, HttpStatus.NOT_FOUND);
    }

    return this.mapToDto(expense);
  }

  async updateExpense(
    id: string,
    dto: UpdateExpenseDto,
    userId: string,
  ): Promise<ExpenseResponseDto> {
    const expense = await this.expenseRepository.findOne({
      where: { id },
      relations: ['project'],
    });

    if (!expense || expense.project.userId !== userId) {
      throw new AppException(ErrorCode.EXPENSE_NOT_FOUND, HttpStatus.NOT_FOUND);
    }

    if (dto.amount !== undefined && dto.amount <= 0) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }

    if (dto.date) {
      const newDate = new Date(dto.date);
      if (isNaN(newDate.getTime())) {
        throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
      }
    }

    if (dto.status && !['recorded', 'verified', 'disputed'].includes(dto.status)) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }

    const catId = dto.categoryId || undefined;
    if (catId) {
      const category = await this.categoriesService.findCategoryInProject(
        catId,
        expense.projectId,
      );
      if (!category) {
        throw new AppException(ErrorCode.CATEGORY_NOT_FOUND, HttpStatus.NOT_FOUND);
      }
    }

    Object.assign(expense, { ...dto, categoryId: catId });
    const updated = await this.expenseRepository.save(expense);
    return this.mapToDto(updated);
  }

  async deleteExpense(id: string, userId: string): Promise<void> {
    const expense = await this.expenseRepository.findOne({
      where: { id },
      relations: ['project'],
    });

    if (!expense || expense.project.userId !== userId) {
      throw new AppException(ErrorCode.EXPENSE_NOT_FOUND, HttpStatus.NOT_FOUND);
    }

    try {
      await this.expenseRepository.remove(expense);
    } catch (error) {
      throw new AppException(ErrorCode.EXPENSE_DELETE_ERROR, HttpStatus.INTERNAL_SERVER_ERROR, {
        details: (error as any).message,
      });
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
        (e) => new Date(e.date) >= startDate && new Date(e.date) <= endDate,
      )
      .map((e) => this.mapToDto(e));
  }

  async getProjectTotalSpent(
    projectId: string,
    userId: string,
  ): Promise<number> {
    await this.projectsService.getProjectById(projectId, userId);

    const expenses = await this.expenseRepository.find({
      where: { projectId },
    });

    return expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  }

  private mapToDto(e: ExpenseEntity): ExpenseResponseDto {
    return {
      id: e.id,
      projectId: e.projectId,
      categoryId: e.categoryId,
      categoryName: e.category?.name,
      amount: Number(e.amount),
      description: e.description,
      date: e.date,
      vendor: e.vendor,
      receiptUrl: e.receiptUrl,
      status: e.status,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    };
  }
}
