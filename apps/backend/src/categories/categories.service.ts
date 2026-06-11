import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryEntity } from './entities/category.entity';
import { ProjectEntity } from '../projects/entities/project.entity';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryResponseDto,
} from './dtos/category.dto';
import { AppException } from '../common/exceptions/app.exception';
import { ErrorCode } from '../common/exceptions/error-codes.enum';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(CategoryEntity)
    private categoryRepository: Repository<CategoryEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
  ) {}

  private async verifyProjectOwnership(
    projectId: string,
    userId: string,
  ): Promise<void> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId, userId },
    });
    if (!project) {
      throw new AppException(
        ErrorCode.PROJECT_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async createCategory(
    projectId: string,
    createCategoryDto: CreateCategoryDto,
    userId: string,
  ): Promise<CategoryResponseDto> {
    await this.verifyProjectOwnership(projectId, userId);

    const existing = await this.categoryRepository.findOne({
      where: { projectId, name: createCategoryDto.name },
    });
    if (existing) {
      throw new AppException(
        ErrorCode.CATEGORY_DUPLICATE_NAME,
        HttpStatus.CONFLICT,
      );
    }

    const category = this.categoryRepository.create({
      projectId,
      name: createCategoryDto.name,
      color: createCategoryDto.color,
    });

    const saved = await this.categoryRepository.save(category);
    return this.mapEntityToDto(saved);
  }

  async getProjectCategories(
    projectId: string,
    userId: string,
  ): Promise<CategoryResponseDto[]> {
    await this.verifyProjectOwnership(projectId, userId);

    const categories = await this.categoryRepository.find({
      where: { projectId },
      order: { name: 'ASC' },
    });

    return categories.map((c) => this.mapEntityToDto(c));
  }

  async getCategoryById(
    id: string,
    userId: string,
  ): Promise<CategoryResponseDto> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['project'],
    });

    if (!category || category.project.userId !== userId) {
      throw new AppException(
        ErrorCode.CATEGORY_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    return this.mapEntityToDto(category);
  }

  async updateCategory(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
    userId: string,
  ): Promise<CategoryResponseDto> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['project'],
    });

    if (!category || category.project.userId !== userId) {
      throw new AppException(
        ErrorCode.CATEGORY_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    if (updateCategoryDto.name && updateCategoryDto.name !== category.name) {
      const existing = await this.categoryRepository.findOne({
        where: { projectId: category.projectId, name: updateCategoryDto.name },
      });
      if (existing && existing.id !== id) {
        throw new AppException(
          ErrorCode.CATEGORY_DUPLICATE_NAME,
          HttpStatus.CONFLICT,
        );
      }
    }

    Object.assign(category, updateCategoryDto);
    const updated = await this.categoryRepository.save(category);
    return this.mapEntityToDto(updated);
  }

  async deleteCategory(id: string, userId: string): Promise<void> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['project'],
    });

    if (!category || category.project.userId !== userId) {
      throw new AppException(
        ErrorCode.CATEGORY_NOT_FOUND,
        HttpStatus.NOT_FOUND,
      );
    }

    try {
      await this.categoryRepository.remove(category);
    } catch (error) {
      throw new AppException(
        ErrorCode.CATEGORY_DELETE_ERROR,
        HttpStatus.INTERNAL_SERVER_ERROR,
        { details: (error as any).message },
      );
    }
  }

  private mapEntityToDto(category: CategoryEntity): CategoryResponseDto {
    return {
      id: category.id,
      projectId: category.projectId,
      name: category.name,
      color: category.color,
      createdAt: category.createdAt,
    };
  }
}
