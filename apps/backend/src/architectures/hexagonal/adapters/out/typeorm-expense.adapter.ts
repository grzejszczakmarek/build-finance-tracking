import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { ExpenseEntity } from '../../../../expenses/entities/expense.entity';
import { IExpenseRepository, FindExpensesOptions } from '../../ports/out/expense-repository.port';
import { Expense } from '../../domain/expense';
import { Money } from '../../domain/money';

@Injectable()
export class TypeOrmExpenseAdapter implements IExpenseRepository {
  constructor(
    @InjectRepository(ExpenseEntity)
    private readonly repo: Repository<ExpenseEntity>,
  ) {}

  async save(expense: Expense): Promise<Expense> {
    const entity = this.toEntity(expense);
    const saved = await this.repo.save(entity);
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Expense | null> {
    const entity = await this.repo.findOne({
      where: { id },
      relations: ['category'],
    });
    return entity ? this.toDomain(entity) : null;
  }

  async findByProjectId(projectId: string): Promise<Expense[]> {
    const entities = await this.repo.find({
      where: { projectId },
      relations: ['category'],
      order: { date: 'DESC' },
    });
    return entities.map((e) => this.toDomain(e));
  }

  async findWithFilters(options: FindExpensesOptions): Promise<Expense[]> {
    const where: any = { projectId: options.projectId };
    if (options.startDate && options.endDate) {
      where.date = Between(options.startDate, options.endDate);
    }
    const entities = await this.repo.find({
      where,
      relations: ['category'],
      order: { date: 'DESC' },
    });
    return entities.map((e) => this.toDomain(e));
  }

  async delete(expense: Expense): Promise<void> {
    const entity = await this.repo.findOne({ where: { id: expense.id } });
    if (entity) {
      await this.repo.remove(entity);
    }
  }

  async sumByProjectId(projectId: string): Promise<number> {
    const result = await this.repo
      .createQueryBuilder('e')
      .select('COALESCE(SUM(e.amount), 0)', 'total')
      .where('e.projectId = :projectId', { projectId })
      .getRawOne();
    return Number(result?.total || 0);
  }

  private toDomain(entity: ExpenseEntity): Expense {
    return new Expense(
      entity.id,
      entity.projectId,
      Money.of(Number(entity.amount)),
      entity.description,
      entity.date,
      entity.vendor,
      entity.receiptUrl,
      entity.status as any,
      entity.categoryId,
      entity.category?.name || null,
      entity.createdAt,
      entity.updatedAt,
    );
  }

  private toEntity(expense: Expense): Partial<ExpenseEntity> {
    return {
      id: expense.id,
      projectId: expense.projectId,
      amount: expense.amount.amount,
      description: expense.description,
      date: expense.date,
      vendor: expense.vendor ?? undefined,
      receiptUrl: expense.receiptUrl ?? undefined,
      status: expense.status,
      categoryId: expense.categoryId ?? undefined,
    };
  }
}
