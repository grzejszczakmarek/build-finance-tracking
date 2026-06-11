import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto, ProjectResponseDto } from './dtos/project.dto';
import { GetUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt.guard';

@ApiTags('Projects')
@Controller('projects')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new project' })
  @ApiResponse({
    status: 201,
    description: 'Project created successfully',
    type: ProjectResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createProject(
    @GetUser() user: CurrentUser,
    @Body() createProjectDto: CreateProjectDto,
  ): Promise<ProjectResponseDto> {
    return this.projectsService.createProject(user.id, createProjectDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all projects for user' })
  @ApiResponse({
    status: 200,
    description: 'Projects retrieved successfully',
    type: [ProjectResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUserProjects(@GetUser() user: CurrentUser): Promise<ProjectResponseDto[]> {
    return this.projectsService.getUserProjects(user.id);
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Project ID' })
  @ApiOperation({ summary: 'Get project by ID' })
  @ApiResponse({
    status: 200,
    description: 'Project retrieved successfully',
    type: ProjectResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Project not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProjectById(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<ProjectResponseDto> {
    return this.projectsService.getProjectById(id, user.id);
  }

  @Put(':id')
  @ApiParam({ name: 'id', description: 'Project ID' })
  @ApiOperation({ summary: 'Update project' })
  @ApiResponse({
    status: 200,
    description: 'Project updated successfully',
    type: ProjectResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Project not found' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateProject(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
    @Body() updateProjectDto: UpdateProjectDto,
  ): Promise<ProjectResponseDto> {
    return this.projectsService.updateProject(id, user.id, updateProjectDto);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', description: 'Project ID' })
  @ApiOperation({ summary: 'Delete project' })
  @ApiResponse({
    status: 204,
    description: 'Project deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Project not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async deleteProject(
    @Param('id') id: string,
    @GetUser() user: CurrentUser,
  ): Promise<void> {
    return this.projectsService.deleteProject(id, user.id);
  }
}
