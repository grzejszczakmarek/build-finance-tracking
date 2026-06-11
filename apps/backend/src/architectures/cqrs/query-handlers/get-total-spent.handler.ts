import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetTotalSpentQuery } from '../queries/get-total-spent.query';
import { ExpenseEntity } from '../../../expenses/entities/expense.entity';

@QueryHandler(GetTotalSpentQuery)
export class GetTotalSpentHandler implements IQueryHandler<GetTotalSpentQuery> {
  constructor(
    @InjectRepository(ExpenseEntity)
    private readonly expenseRepository: Repository<ExpenseEntity>,
  ) {}

  async execute(query: GetTotalSpentQuery): Promise<number> {
    const result = await this.expenseRepository
      .createQueryBuilder('e')
      .select('COALESCE(SUM(e.amount), 0)', 'total')
      .where('e.projectId = :projectId', { projectId: query.projectId })
      .getRawOne();

    return Number(result?.total || 0);
  }
}
