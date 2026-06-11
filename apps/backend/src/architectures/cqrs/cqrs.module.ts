import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule as NestCqrsModule } from '@nestjs/cqrs';
import { ExpenseEntity } from '../../expenses/entities/expense.entity';
import { ProjectsModule } from '../../projects/projects.module';
import { CategoriesModule } from '../../categories/categories.module';
import { CqrsController } from './controllers/cqrs.controller';
import { CreateExpenseHandler } from './commands-handlers/create-expense.handler';
import { UpdateExpenseHandler } from './commands-handlers/update-expense.handler';
import { DeleteExpenseHandler } from './commands-handlers/delete-expense.handler';
import { GetExpensesHandler } from './query-handlers/get-expenses.handler';
import { GetExpenseByIdHandler } from './query-handlers/get-expense.handler';
import { GetTotalSpentHandler } from './query-handlers/get-total-spent.handler';
import { GetExpensesByDateRangeHandler } from './query-handlers/get-expenses-by-date-range.handler';

const commandHandlers = [
  CreateExpenseHandler,
  UpdateExpenseHandler,
  DeleteExpenseHandler,
];

const queryHandlers = [
  GetExpensesHandler,
  GetExpenseByIdHandler,
  GetTotalSpentHandler,
  GetExpensesByDateRangeHandler,
];

@Module({
  imports: [
    NestCqrsModule,
    TypeOrmModule.forFeature([ExpenseEntity]),
    ProjectsModule,
    CategoriesModule,
  ],
  controllers: [CqrsController],
  providers: [...commandHandlers, ...queryHandlers],
})
export class CqrsArchModule {}
