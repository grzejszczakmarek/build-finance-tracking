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
import { ExpensesService } from './expenses.service';
import {
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto,
} from './dtos/expense.dto';
import { GetUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt.guard';

@ApiTags('Expenses')
@Controller('expenses')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExpensesController {
  constructor(private expensesService: ExpensesService) {}

  @Post(':projectId')
  @ApiParam({ name: 'projectId', description: 'Project ID' })
  @ApiOperation({ summary: 'Create a new expense' })
  @ApiResponse({
    status: 201,
    description: 'Expense created successfully',
    type: ExpenseResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Project not found' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createExpense(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
    @Body() createExpenseDto: CreateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.expensesService.createExpense(projectId, createExpenseDto, user.id);
  }

  @Get('project/:projectId')
  @ApiParam({ name: 'projectId', description: 'Project ID' })
  @ApiOperation({ summary: 'Get all expenses for project' })
  @ApiResponse({
    status: 200,
    description: 'Expenses retrieved successfully',
    type: [ExpenseResponseDto],
  })
  @ApiResponse({ status: 404, description: 'Project not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProjectExpenses(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto[]> {
    return this.expensesService.getProjectExpenses(projectId, user.id);
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Expense ID' })
  @ApiOperation({ summary: 'Get expense by ID' })
  @ApiResponse({
    status: 200,
    description: 'Expense retrieved successfully',
    type: ExpenseResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Expense not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getExpenseById(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto> {
    return this.expensesService.getExpenseById(id, user.id);
  }

  @Put(':id')
  @ApiParam({ name: 'id', description: 'Expense ID' })
  @ApiOperation({ summary: 'Update expense' })
  @ApiResponse({
    status: 200,
    description: 'Expense updated successfully',
    type: ExpenseResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Expense not found' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateExpense(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
    @Body() updateExpenseDto: UpdateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.expensesService.updateExpense(id, updateExpenseDto, user.id);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', description: 'Expense ID' })
  @ApiOperation({ summary: 'Delete expense' })
  @ApiResponse({
    status: 204,
    description: 'Expense deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Expense not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async deleteExpense(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<void> {
    return this.expensesService.deleteExpense(id, user.id);
  }

  @Get('project/:projectId/range')
  @ApiParam({ name: 'projectId', description: 'Project ID' })
  @ApiQuery({ name: 'startDate', description: 'Start date' })
  @ApiQuery({ name: 'endDate', description: 'End date' })
  @ApiOperation({ summary: 'Get expenses by date range' })
  @ApiResponse({
    status: 200,
    description: 'Expenses retrieved successfully',
    type: [ExpenseResponseDto],
  })
  @ApiResponse({ status: 404, description: 'Project not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getExpensesByDateRange(
    @Param('projectId') projectId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto[]> {
    return this.expensesService.getExpensesByDateRange(
      projectId,
      new Date(startDate),
      new Date(endDate),
      user.id,
    );
  }

  @Get('project/:projectId/total-spent')
  @ApiParam({ name: 'projectId', description: 'Project ID' })
  @ApiOperation({ summary: 'Get total spent for project' })
  @ApiResponse({
    status: 200,
    description: 'Total spent retrieved successfully',
    schema: { type: 'object', properties: { totalSpent: { type: 'number' } } },
  })
  @ApiResponse({ status: 404, description: 'Project not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProjectTotalSpent(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<{ totalSpent: number }> {
    const totalSpent = await this.expensesService.getProjectTotalSpent(projectId, user.id);
    return { totalSpent };
  }
}
