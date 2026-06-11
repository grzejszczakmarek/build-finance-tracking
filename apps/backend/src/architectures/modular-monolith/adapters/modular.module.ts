import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { ExpenseEntity } from '../../../expenses/entities/expense.entity';
import { CategoriesModule } from '../../../categories/categories.module';
import { ProjectsModule } from '../../../projects/projects.module';
import { ModularController } from './modular.controller';
import { ModularExpensesService } from './modular-expenses.service';
import { ProjectsFacadeImpl } from './projects-facade.impl';
import { PROJECTS_FACADE } from '../shared/projects-facade.interface';

@Module({
  imports: [
    TypeOrmModule.forFeature([ExpenseEntity]),
    CqrsModule,
    CategoriesModule,
    ProjectsModule,
  ],
  controllers: [ModularController],
  providers: [
    ModularExpensesService,
    {
      provide: PROJECTS_FACADE,
      useClass: ProjectsFacadeImpl,
    },
  ],
})
export class ModularMonolithModule {}
