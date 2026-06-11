import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BaselineController } from './baseline.controller';
import { BaselineService } from './baseline.service';
import { ExpenseEntity } from '../../expenses/entities/expense.entity';
import { ProjectsModule } from '../../projects/projects.module';
import { CategoriesModule } from '../../categories/categories.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ExpenseEntity]),
    ProjectsModule,
    CategoriesModule,
  ],
  controllers: [BaselineController],
  providers: [BaselineService],
})
export class BaselineModule {}
