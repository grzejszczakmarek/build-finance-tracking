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
  Inject,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import {
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto,
} from '../../dtos/expense.dto';
import { GetUser, CurrentUser } from '../../../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../../common/guards/jwt.guard';
import {
  ICreateExpenseUseCase,
  IGetExpensesUseCase,
  IGetExpenseByIdUseCase,
  IUpdateExpenseUseCase,
  IDeleteExpenseUseCase,
  IGetExpensesByDateRangeUseCase,
  IGetTotalSpentUseCase,
  CREATE_EXPENSE_USE_CASE,
  GET_EXPENSES_USE_CASE,
  GET_EXPENSE_BY_ID_USE_CASE,
  UPDATE_EXPENSE_USE_CASE,
  DELETE_EXPENSE_USE_CASE,
  GET_EXPENSES_BY_DATE_RANGE_USE_CASE,
  GET_TOTAL_SPENT_USE_CASE,
} from '../../ports/in/expense-use-cases';

@ApiTags('Hexagonal - Expenses')
@Controller('hexagonal/expenses')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class HexagonalController {
  constructor(
    @Inject(CREATE_EXPENSE_USE_CASE)
    private readonly createExpenseUseCase: ICreateExpenseUseCase,
    @Inject(GET_EXPENSES_USE_CASE)
    private readonly getExpensesUseCase: IGetExpensesUseCase,
    @Inject(GET_EXPENSE_BY_ID_USE_CASE)
    private readonly getExpenseByIdUseCase: IGetExpenseByIdUseCase,
    @Inject(UPDATE_EXPENSE_USE_CASE)
    private readonly updateExpenseUseCase: IUpdateExpenseUseCase,
    @Inject(DELETE_EXPENSE_USE_CASE)
    private readonly deleteExpenseUseCase: IDeleteExpenseUseCase,
    @Inject(GET_EXPENSES_BY_DATE_RANGE_USE_CASE)
    private readonly getExpensesByDateRangeUseCase: IGetExpensesByDateRangeUseCase,
    @Inject(GET_TOTAL_SPENT_USE_CASE)
    private readonly getTotalSpentUseCase: IGetTotalSpentUseCase,
  ) {}

  @Post(':projectId')
  @ApiOperation({ summary: '[Hexagonal] Create a new expense' })
  @ApiResponse({ status: 201, description: 'Expense created', type: ExpenseResponseDto })
  async createExpense(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
    @Body() dto: CreateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.createExpenseUseCase.createExpense(
      { projectId, ...dto },
      user.id,
    );
  }

  @Get('project/:projectId')
  @ApiOperation({ summary: '[Hexagonal] Get all expenses for project' })
  @ApiResponse({ status: 200, description: 'Expenses retrieved', type: [ExpenseResponseDto] })
  async getProjectExpenses(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto[]> {
    return this.getExpensesUseCase.getProjectExpenses(projectId, user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: '[Hexagonal] Get expense by ID' })
  @ApiResponse({ status: 200, description: 'Expense retrieved', type: ExpenseResponseDto })
  async getExpenseById(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto> {
    return this.getExpenseByIdUseCase.getExpenseById(id, user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: '[Hexagonal] Update expense' })
  @ApiResponse({ status: 200, description: 'Expense updated', type: ExpenseResponseDto })
  async updateExpense(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
    @Body() dto: UpdateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.updateExpenseUseCase.updateExpense(id, dto, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[Hexagonal] Delete expense' })
  @ApiResponse({ status: 204, description: 'Expense deleted' })
  async deleteExpense(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<void> {
    return this.deleteExpenseUseCase.deleteExpense(id, user.id);
  }

  @Get('project/:projectId/range')
  @ApiOperation({ summary: '[Hexagonal] Get expenses by date range' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiResponse({ status: 200, description: 'Expenses retrieved', type: [ExpenseResponseDto] })
  async getExpensesByDateRange(
    @Param('projectId') projectId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto[]> {
    return this.getExpensesByDateRangeUseCase.getExpensesByDateRange(
      projectId,
      new Date(startDate),
      new Date(endDate),
      user.id,
    );
  }

  @Get('project/:projectId/total-spent')
  @ApiOperation({ summary: '[Hexagonal] Get total spent for project' })
  @ApiResponse({ status: 200, description: 'Total spent' })
  async getProjectTotalSpent(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<{ totalSpent: number }> {
    const totalSpent = await this.getTotalSpentUseCase.getTotalSpent(projectId, user.id);
    return { totalSpent };
  }
}
