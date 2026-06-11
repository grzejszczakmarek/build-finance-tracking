export interface ProjectInfo {
  id: string;
  userId: string;
  name: string;
}

export const PROJECTS_FACADE = 'PROJECTS_FACADE';

export interface ProjectsFacade {
  findProjectOrThrow(projectId: string, userId: string): Promise<ProjectInfo>;
  verifyOwnership(projectId: string, userId: string): Promise<boolean>;
}
