import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeleteExpenseCommand } from '../commands/delete-expense.command';
import { ExpenseEntity } from '../../../expenses/entities/expense.entity';
import { AppException } from '../../../common/exceptions/app.exception';
import { ErrorCode } from '../../../common/exceptions/error-codes.enum';

@CommandHandler(DeleteExpenseCommand)
export class DeleteExpenseHandler implements ICommandHandler<DeleteExpenseCommand> {
  constructor(
    @InjectRepository(ExpenseEntity)
    private readonly expenseRepository: Repository<ExpenseEntity>,
  ) {}

  async execute(command: DeleteExpenseCommand): Promise<void> {
    const expense = await this.expenseRepository.findOne({
      where: { id: command.id },
      relations: ['project'],
    });

    if (!expense || expense.project.userId !== command.userId) {
      throw new AppException(ErrorCode.EXPENSE_NOT_FOUND, HttpStatus.NOT_FOUND);
    }

    try {
      await this.expenseRepository.remove(expense);
    } catch (error) {
      throw new AppException(ErrorCode.EXPENSE_DELETE_ERROR, HttpStatus.INTERNAL_SERVER_ERROR, {
        details: (error as any).message,
      });
    }
  }
}
