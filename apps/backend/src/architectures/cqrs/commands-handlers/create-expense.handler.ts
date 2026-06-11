import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuid } from 'uuid';
import { CreateExpenseCommand } from '../commands/create-expense.command';
import { ExpenseEntity } from '../../../expenses/entities/expense.entity';
import { ProjectsService } from '../../../projects/projects.service';
import { CategoriesService } from '../../../categories/categories.service';
import { ExpenseResponseDto } from '../dtos/expense.dto';
import { AppException } from '../../../common/exceptions/app.exception';
import { ErrorCode } from '../../../common/exceptions/error-codes.enum';

@CommandHandler(CreateExpenseCommand)
export class CreateExpenseHandler implements ICommandHandler<CreateExpenseCommand> {
  constructor(
    @InjectRepository(ExpenseEntity)
    private readonly expenseRepository: Repository<ExpenseEntity>,
    private readonly projectsService: ProjectsService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async execute(command: CreateExpenseCommand): Promise<ExpenseResponseDto> {
    await this.projectsService.getProjectById(command.projectId, command.userId);

    if (command.amount <= 0) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }

    const expenseDate = new Date(command.date);
    if (isNaN(expenseDate.getTime())) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }

    const categoryId = command.categoryId || undefined;
    if (categoryId) {
      const category = await this.categoriesService.findCategoryInProject(
        categoryId,
        command.projectId,
      );
      if (!category) {
        throw new AppException(ErrorCode.CATEGORY_NOT_FOUND, HttpStatus.NOT_FOUND);
      }
    }

    const expense = this.expenseRepository.create({
      id: uuid(),
      projectId: command.projectId,
      amount: command.amount,
      description: command.description,
      date: expenseDate,
      vendor: command.vendor,
      receiptUrl: command.receiptUrl,
      status: 'recorded',
      ...(categoryId && { categoryId }),
    } as ExpenseEntity);

    const saved = await this.expenseRepository.save(expense);
    const loaded = await this.expenseRepository.findOne({
      where: { id: saved.id },
      relations: ['category'],
    });

    return this.toDto(loaded!);
  }

  private toDto(e: ExpenseEntity): ExpenseResponseDto {
    return {
      id: e.id,
      projectId: e.projectId,
      categoryId: e.categoryId,
      categoryName: e.category?.name,
      amount: Number(e.amount),
      description: e.description,
      date: e.date,
      vendor: e.vendor || '',
      receiptUrl: e.receiptUrl || '',
      status: e.status,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    };
  }
}
