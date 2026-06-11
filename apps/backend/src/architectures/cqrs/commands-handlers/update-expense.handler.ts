import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateExpenseCommand } from '../commands/update-expense.command';
import { ExpenseEntity } from '../../../expenses/entities/expense.entity';
import { CategoriesService } from '../../../categories/categories.service';
import { ExpenseResponseDto } from '../dtos/expense.dto';
import { AppException } from '../../../common/exceptions/app.exception';
import { ErrorCode } from '../../../common/exceptions/error-codes.enum';

@CommandHandler(UpdateExpenseCommand)
export class UpdateExpenseHandler implements ICommandHandler<UpdateExpenseCommand> {
  constructor(
    @InjectRepository(ExpenseEntity)
    private readonly expenseRepository: Repository<ExpenseEntity>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async execute(command: UpdateExpenseCommand): Promise<ExpenseResponseDto> {
    const expense = await this.expenseRepository.findOne({
      where: { id: command.id },
      relations: ['project'],
    });

    if (!expense || expense.project.userId !== command.userId) {
      throw new AppException(ErrorCode.EXPENSE_NOT_FOUND, HttpStatus.NOT_FOUND);
    }

    if (command.amount !== undefined && command.amount <= 0) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }

    if (command.date) {
      const newDate = new Date(command.date);
      if (isNaN(newDate.getTime())) {
        throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
      }
    }

    if (command.status && !['recorded', 'verified', 'disputed'].includes(command.status)) {
      throw new AppException(ErrorCode.EXPENSE_INVALID_DATE, HttpStatus.BAD_REQUEST);
    }

    const catId = command.categoryId || undefined;
    if (catId) {
      const category = await this.categoriesService.findCategoryInProject(
        catId,
        expense.projectId,
      );
      if (!category) {
        throw new AppException(ErrorCode.CATEGORY_NOT_FOUND, HttpStatus.NOT_FOUND);
      }
    }

    Object.assign(expense, {
      ...(command.amount !== undefined && { amount: command.amount }),
      ...(command.description !== undefined && { description: command.description }),
      ...(command.date !== undefined && { date: new Date(command.date) }),
      ...(command.vendor !== undefined && { vendor: command.vendor }),
      ...(command.receiptUrl !== undefined && { receiptUrl: command.receiptUrl }),
      ...(command.status !== undefined && { status: command.status }),
      ...(catId !== undefined && { categoryId: catId }),
    });

    const updated = await this.expenseRepository.save(expense);
    const loaded = await this.expenseRepository.findOne({
      where: { id: updated.id },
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
