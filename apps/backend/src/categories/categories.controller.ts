import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryResponseDto,
} from './dtos/category.dto';
import { GetUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt.guard';

@ApiTags('Categories')
@Controller('projects/:projectId/categories')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new category for a project' })
  @ApiResponse({
    status: 201,
    description: 'Category created successfully',
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Project not found' })
  @ApiResponse({ status: 409, description: 'Duplicate category name' })
  async createCategory(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.createCategory(projectId, createCategoryDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all categories for a project' })
  @ApiResponse({
    status: 200,
    description: 'Categories retrieved successfully',
    type: [CategoryResponseDto],
  })
  async getProjectCategories(
    @Param('projectId') projectId: string,
    @GetUser() user: CurrentUser,
  ): Promise<CategoryResponseDto[]> {
    return this.categoriesService.getProjectCategories(projectId, user.id);
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Category ID' })
  @ApiOperation({ summary: 'Get category by ID' })
  @ApiResponse({
    status: 200,
    description: 'Category retrieved successfully',
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async getCategoryById(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.getCategoryById(id, user.id);
  }

  @Put(':id')
  @ApiParam({ name: 'id', description: 'Category ID' })
  @ApiOperation({ summary: 'Update category' })
  @ApiResponse({
    status: 200,
    description: 'Category updated successfully',
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Category not found' })
  @ApiResponse({ status: 409, description: 'Duplicate category name' })
  async updateCategory(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.categoriesService.updateCategory(id, updateCategoryDto, user.id);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', description: 'Category ID' })
  @ApiOperation({ summary: 'Delete category' })
  @ApiResponse({
    status: 204,
    description: 'Category deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async deleteCategory(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<void> {
    return this.categoriesService.deleteCategory(id, user.id);
  }
}
