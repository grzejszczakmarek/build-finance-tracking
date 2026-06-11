import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpenseEntity } from '../../../expenses/entities/expense.entity';
import { HexagonalController } from './in/hexagonal.controller';
import { ExpenseService, EXPENSE_REPOSITORY_PORT } from './in/expense-service.impl';
import { TypeOrmExpenseAdapter } from './out/typeorm-expense.adapter';
import {
  CREATE_EXPENSE_USE_CASE,
  GET_EXPENSES_USE_CASE,
  GET_EXPENSE_BY_ID_USE_CASE,
  UPDATE_EXPENSE_USE_CASE,
  DELETE_EXPENSE_USE_CASE,
  GET_EXPENSES_BY_DATE_RANGE_USE_CASE,
  GET_TOTAL_SPENT_USE_CASE,
} from '../ports/in/expense-use-cases';

@Module({
  imports: [TypeOrmModule.forFeature([ExpenseEntity])],
  controllers: [HexagonalController],
  providers: [
    {
      provide: EXPENSE_REPOSITORY_PORT,
      useClass: TypeOrmExpenseAdapter,
    },
    {
      provide: CREATE_EXPENSE_USE_CASE,
      useClass: ExpenseService,
    },
    {
      provide: GET_EXPENSES_USE_CASE,
      useClass: ExpenseService,
    },
    {
      provide: GET_EXPENSE_BY_ID_USE_CASE,
      useClass: ExpenseService,
    },
    {
      provide: UPDATE_EXPENSE_USE_CASE,
      useClass: ExpenseService,
    },
    {
      provide: DELETE_EXPENSE_USE_CASE,
      useClass: ExpenseService,
    },
    {
      provide: GET_EXPENSES_BY_DATE_RANGE_USE_CASE,
      useClass: ExpenseService,
    },
    {
      provide: GET_TOTAL_SPENT_USE_CASE,
      useClass: ExpenseService,
    },
  ],
})
export class HexagonalModule {}
