import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  constructor(private api: ApiService) {}

  getCategories(projectId: string): Observable<Category[]> {
    return this.api.get<Category[]>(`/projects/${projectId}/categories`);
  }

  createCategory(projectId: string, data: CreateCategoryRequest): Observable<Category> {
    return this.api.post<Category>(`/projects/${projectId}/categories`, data);
  }

  updateCategory(projectId: string, id: string, data: UpdateCategoryRequest): Observable<Category> {
    return this.api.put<Category>(`/projects/${projectId}/categories/${id}`, data);
  }

  deleteCategory(projectId: string, id: string): Observable<void> {
    return this.api.delete<void>(`/projects/${projectId}/categories/${id}`);
  }
}
