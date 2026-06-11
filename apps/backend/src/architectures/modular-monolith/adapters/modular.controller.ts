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
import { ModularExpensesService } from './modular-expenses.service';
import {
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseResponseDto,
} from '../dtos/expense.dto';
import { GetUser, CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt.guard';

@ApiTags('Modular Monolith - Expenses')
@Controller('modular/expenses')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ModularController {
  constructor(
    private readonly modularExpensesService: ModularExpensesService,
  ) {}

  @Post(':projectId')
  @ApiOperation({ summary: '[Modular] Create a new expense' })
  @ApiResponse({ status: 201, description: 'Expense created', type: ExpenseResponseDto })
  async createExpense(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
    @Body() dto: CreateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.modularExpensesService.createExpense(projectId, dto, user.id);
  }

  @Get('project/:projectId')
  @ApiOperation({ summary: '[Modular] Get all expenses for project' })
  @ApiResponse({ status: 200, description: 'Expenses retrieved', type: [ExpenseResponseDto] })
  async getProjectExpenses(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto[]> {
    return this.modularExpensesService.getProjectExpenses(projectId, user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: '[Modular] Get expense by ID' })
  @ApiResponse({ status: 200, description: 'Expense retrieved', type: ExpenseResponseDto })
  async getExpenseById(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto> {
    return this.modularExpensesService.getExpenseById(id, user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: '[Modular] Update expense' })
  @ApiResponse({ status: 200, description: 'Expense updated', type: ExpenseResponseDto })
  async updateExpense(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
    @Body() dto: UpdateExpenseDto,
  ): Promise<ExpenseResponseDto> {
    return this.modularExpensesService.updateExpense(id, dto, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '[Modular] Delete expense' })
  @ApiResponse({ status: 204, description: 'Expense deleted' })
  async deleteExpense(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<void> {
    return this.modularExpensesService.deleteExpense(id, user.id);
  }

  @Get('project/:projectId/range')
  @ApiOperation({ summary: '[Modular] Get expenses by date range' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiResponse({ status: 200, description: 'Expenses retrieved', type: [ExpenseResponseDto] })
  async getExpensesByDateRange(
    @Param('projectId') projectId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @GetUser() user: CurrentUser,
  ): Promise<ExpenseResponseDto[]> {
    return this.modularExpensesService.getExpensesByDateRange(
      projectId,
      new Date(startDate),
      new Date(endDate),
      user.id,
    );
  }

  @Get('project/:projectId/total-spent')
  @ApiOperation({ summary: '[Modular] Get total spent for project' })
  @ApiResponse({ status: 200, description: 'Total spent' })
  async getProjectTotalSpent(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<{ totalSpent: number }> {
    const totalSpent = await this.modularExpensesService.getProjectTotalSpent(
      projectId,
      user.id,
    );
    return { totalSpent };
  }
}
