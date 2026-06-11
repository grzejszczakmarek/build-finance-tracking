import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetExpenseByIdQuery } from '../queries/get-expense.query';
import { ExpenseEntity } from '../../../expenses/entities/expense.entity';
import { ExpenseResponseDto } from '../dtos/expense.dto';
import { AppException } from '../../../common/exceptions/app.exception';
import { ErrorCode } from '../../../common/exceptions/error-codes.enum';

@QueryHandler(GetExpenseByIdQuery)
export class GetExpenseByIdHandler implements IQueryHandler<GetExpenseByIdQuery> {
  constructor(
    @InjectRepository(ExpenseEntity)
    private readonly expenseRepository: Repository<ExpenseEntity>,
  ) {}

  async execute(query: GetExpenseByIdQuery): Promise<ExpenseResponseDto> {
    const expense = await this.expenseRepository
      .createQueryBuilder('e')
      .leftJoinAndSelect('e.project', 'p')
      .leftJoinAndSelect('e.category', 'c')
      .where('e.id = :id', { id: query.id })
      .getOne();

    if (!expense || expense.project.userId !== query.userId) {
      throw new AppException(ErrorCode.EXPENSE_NOT_FOUND, HttpStatus.NOT_FOUND);
    }

    return {
      id: expense.id,
      projectId: expense.projectId,
      categoryId: expense.categoryId,
      categoryName: expense.category?.name ?? undefined,
      amount: Number(expense.amount),
      description: expense.description,
      date: expense.date,
      vendor: expense.vendor || '',
      receiptUrl: expense.receiptUrl || '',
      status: expense.status,
      createdAt: expense.createdAt,
      updatedAt: expense.updatedAt,
    };
  }
}
