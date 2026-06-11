import { Injectable } from '@nestjs/common';
import { ProjectsFacade, ProjectInfo } from '../shared/projects-facade.interface';
import { ProjectsService } from '../../../projects/projects.service';

@Injectable()
export class ProjectsFacadeImpl implements ProjectsFacade {
  constructor(private readonly projectsService: ProjectsService) {}

  async findProjectOrThrow(projectId: string, userId: string): Promise<ProjectInfo> {
    const project = await this.projectsService.getProjectById(projectId, userId);
    return { id: project.id, userId: project.userId, name: project.name };
  }

  async verifyOwnership(projectId: string, userId: string): Promise<boolean> {
    return this.projectsService.verifyProjectOwnership(projectId, userId);
  }
}
