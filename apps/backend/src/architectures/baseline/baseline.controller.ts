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
import { BaselineService } from './baseline.service';
import {
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto,
} from './dtos/expense.dto';
import { GetUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt.guard';

@ApiTags('Baseline - Expenses')
@Controller('baseline/expenses')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BaselineController {
  constructor(private readonly baselineService: BaselineService) {}

  @Post(':projectId')
  @ApiOperation({ summary: '[Baseline] Create a new expense' })
  @ApiResponse({ status: 201, description: 'Expense created', type: ExpenseResponseDto })
  async createExpense(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
    @Body() dto: CreateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.baselineService.createExpense(projectId, dto, user.id);
  }

  @Get('project/:projectId')
  @ApiOperation({ summary: '[Baseline] Get all expenses for project' })
  @ApiResponse({ status: 200, description: 'Expenses retrieved', type: [ExpenseResponseDto] })
  async getProjectExpenses(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto[]> {
    return this.baselineService.getProjectExpenses(projectId, user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: '[Baseline] Get expense by ID' })
  @ApiResponse({ status: 200, description: 'Expense retrieved', type: ExpenseResponseDto })
  async getExpenseById(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto> {
    return this.baselineService.getExpenseById(id, user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: '[Baseline] Update expense' })
  @ApiResponse({ status: 200, description: 'Expense updated', type: ExpenseResponseDto })
  async updateExpense(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
    @Body() dto: UpdateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.baselineService.updateExpense(id, dto, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[Baseline] Delete expense' })
  @ApiResponse({ status: 204, description: 'Expense deleted' })
  async deleteExpense(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<void> {
    return this.baselineService.deleteExpense(id, user.id);
  }

  @Get('project/:projectId/range')
  @ApiOperation({ summary: '[Baseline] Get expenses by date range' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiResponse({ status: 200, description: 'Expenses retrieved', type: [ExpenseResponseDto] })
  async getExpensesByDateRange(
    @Param('projectId') projectId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto[]> {
    return this.baselineService.getExpensesByDateRange(
      projectId,
      new Date(startDate),
      new Date(endDate),
      user.id,
    );
  }

  @Get('project/:projectId/total-spent')
  @ApiOperation({ summary: '[Baseline] Get total spent for project' })
  @ApiResponse({ status: 200, description: 'Total spent' })
  async getProjectTotalSpent(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<{ totalSpent: number }> {
    const totalSpent = await this.baselineService.getProjectTotalSpent(projectId, user.id);
    return { totalSpent };
  }
}
