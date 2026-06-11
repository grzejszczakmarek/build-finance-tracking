export interface Category {
  id: string;
  projectId: string;
  name: string;
  color?: string;
  createdAt: string;
}

export interface CreateCategoryRequest {
  name: string;
  color?: string;
}

export interface UpdateCategoryRequest {
  name?: string;
  color?: string;
}
