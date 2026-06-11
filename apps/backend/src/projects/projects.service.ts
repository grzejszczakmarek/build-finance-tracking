import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectEntity } from './entities/project.entity';
import { CreateProjectDto, UpdateProjectDto, ProjectResponseDto } from './dtos/project.dto';
import { AppException } from '../common/exceptions/app.exception';
import { ErrorCode } from '../common/exceptions/error-codes.enum';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
  ) {}

  /**
   * Create a new project for the user
   */
  async createProject(
    userId: string,
    createProjectDto: CreateProjectDto,
  ): Promise<ProjectResponseDto> {
    const project = this.projectRepository.create({
      ...createProjectDto,
      userId,
      status: 'planning',
    });

    const savedProject = await this.projectRepository.save(project);
    return this.mapEntityToDto(savedProject);
  }

  /**
   * Get all projects for a user
   */
  async getUserProjects(userId: string): Promise<ProjectResponseDto[]> {
    const projects = await this.projectRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });

    return projects.map((project) => this.mapEntityToDto(project));
  }

  /**
   * Get a single project by ID
   */
  async getProjectById(id: string, userId: string): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({
      where: { id, userId },
    });

    if (!project) {
      throw new AppException(
        ErrorCode.PROJECT_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    return this.mapEntityToDto(project);
  }

  /**
   * Update a project
   */
  async updateProject(
    id: string,
    userId: string,
    updateProjectDto: UpdateProjectDto,
  ): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({
      where: { id, userId },
    });

    if (!project) {
      throw new AppException(
        ErrorCode.PROJECT_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    // Validate status if provided
    if (
      updateProjectDto.status &&
      !['planning', 'in_progress', 'completed'].includes(updateProjectDto.status)
    ) {
      throw new AppException(
        ErrorCode.PROJECT_INVALID_STATUS,
        HttpStatus.BAD_REQUEST,
      );
    }

    Object.assign(project, updateProjectDto);
    const updatedProject = await this.projectRepository.save(project);

    return this.mapEntityToDto(updatedProject);
  }

  /**
   * Delete a project
   */
  async deleteProject(id: string, userId: string): Promise<void> {
    const project = await this.projectRepository.findOne({
      where: { id, userId },
    });

    if (!project) {
      throw new AppException(
        ErrorCode.PROJECT_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    try {
      await this.projectRepository.remove(project);
    } catch (error) {
      throw new AppException(
        ErrorCode.PROJECT_DELETE_ERROR,
        HttpStatus.INTERNAL_SERVER_ERROR,
        { details: (error as any).message },
      );
    }
  }

  /**
   * Verify project ownership
   */
  async verifyProjectOwnership(id: string, userId: string): Promise<boolean> {
    const project = await this.projectRepository.findOne({
      where: { id, userId },
    });

    return !!project;
  }

  /**
   * Map entity to DTO
   */
  private mapEntityToDto(project: ProjectEntity): ProjectResponseDto {
    return {
      id: project.id,
      userId: project.userId,
      name: project.name,
      description: project.description,
      location: project.location,
      startDate: project.startDate,
      endDate: project.endDate,
      status: project.status,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }
}
