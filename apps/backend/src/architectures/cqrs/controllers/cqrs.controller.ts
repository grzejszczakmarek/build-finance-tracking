import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto,
} from '../dtos/expense.dto';
import { GetUser, CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt.guard';
import { CreateExpenseCommand } from '../commands/create-expense.command';
import { UpdateExpenseCommand } from '../commands/update-expense.command';
import { DeleteExpenseCommand } from '../commands/delete-expense.command';
import { GetExpensesQuery } from '../queries/get-expenses.query';
import { GetExpenseByIdQuery } from '../queries/get-expense.query';
import { GetTotalSpentQuery } from '../queries/get-total-spent.query';
import { GetExpensesByDateRangeQuery } from '../queries/get-expenses-by-date-range.query';

@ApiTags('CQRS - Expenses')
@Controller('cqrs/expenses')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CqrsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post(':projectId')
  @ApiOperation({ summary: '[CQRS] Create a new expense' })
  @ApiResponse({ status: 201, description: 'Expense created', type: ExpenseResponseDto })
  async createExpense(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
    @Body() dto: CreateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.commandBus.execute(
      new CreateExpenseCommand(
        projectId,
        dto.amount,
        dto.description,
        dto.date,
        user.id,
        dto.vendor,
        dto.receiptUrl,
        dto.categoryId,
      ),
    );
  }

  @Get('project/:projectId')
  @ApiOperation({ summary: '[CQRS] Get all expenses for project' })
  @ApiResponse({ status: 200, description: 'Expenses retrieved', type: [ExpenseResponseDto] })
  async getProjectExpenses(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto[]> {
    return this.queryBus.execute(new GetExpensesQuery(projectId, user.id));
  }

  @Get(':id')
  @ApiOperation({ summary: '[CQRS] Get expense by ID' })
  @ApiResponse({ status: 200, description: 'Expense retrieved', type: ExpenseResponseDto })
  async getExpenseById(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto> {
    return this.queryBus.execute(new GetExpenseByIdQuery(id, user.id));
  }

  @Put(':id')
  @ApiOperation({ summary: '[CQRS] Update expense' })
  @ApiResponse({ status: 200, description: 'Expense updated', type: ExpenseResponseDto })
  async updateExpense(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
    @Body() dto: UpdateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.commandBus.execute(
      new UpdateExpenseCommand(
        id,
        user.id,
        dto.amount,
        dto.description,
        dto.date,
        dto.vendor,
        dto.receiptUrl,
        dto.categoryId,
        dto.status,
      ),
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: '[CQRS] Delete expense' })
  @ApiResponse({ status: 204, description: 'Expense deleted' })
  async deleteExpense(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<void> {
    return this.commandBus.execute(new DeleteExpenseCommand(id, user.id));
  }

  @Get('project/:projectId/range')
  @ApiOperation({ summary: '[CQRS] Get expenses by date range' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiResponse({ status: 200, description: 'Expenses retrieved', type: [ExpenseResponseDto] })
  async getExpensesByDateRange(
    @Param('projectId') projectId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto[]> {
    return this.queryBus.execute(
      new GetExpensesByDateRangeQuery(
        projectId,
        new Date(startDate),
        new Date(endDate),
        user.id,
      ),
    );
  }

  @Get('project/:projectId/total-spent')
  @ApiOperation({ summary: '[CQRS] Get total spent for project' })
  @ApiResponse({ status: 200, description: 'Total spent' })
  async getProjectTotalSpent(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<{ totalSpent: number }> {
    const totalSpent = await this.queryBus.execute(
      new GetTotalSpentQuery(projectId, user.id),
    );
    return { totalSpent };
  }
}
