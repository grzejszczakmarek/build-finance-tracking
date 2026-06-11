import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetExpensesByDateRangeQuery } from '../queries/get-expenses-by-date-range.query';
import { ExpenseEntity } from '../../../expenses/entities/expense.entity';
import { ExpenseResponseDto } from '../dtos/expense.dto';

@QueryHandler(GetExpensesByDateRangeQuery)
export class GetExpensesByDateRangeHandler
  implements IQueryHandler<GetExpensesByDateRangeQuery>
{
  constructor(
    @InjectRepository(ExpenseEntity)
    private readonly expenseRepository: Repository<ExpenseEntity>,
  ) {}

  async execute(query: GetExpensesByDateRangeQuery): Promise<ExpenseResponseDto[]> {
    const expenses = await this.expenseRepository
      .createQueryBuilder('e')
      .leftJoinAndSelect('e.category', 'c')
      .where('e.projectId = :projectId', { projectId: query.projectId })
      .andWhere('e.date BETWEEN :startDate AND :endDate', {
        startDate: query.startDate,
        endDate: query.endDate,
      })
      .orderBy('e.date', 'DESC')
      .getMany();

    return expenses.map((e) => ({
      id: e.id,
      projectId: e.projectId,
      categoryId: e.categoryId ?? undefined,
      categoryName: e.category?.name ?? undefined,
      amount: Number(e.amount),
      description: e.description,
      date: e.date,
      vendor: e.vendor || '',
      receiptUrl: e.receiptUrl || '',
      status: e.status,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    }));
  }
}
