import { Routes } from '@angular/router';
import { ProjectListComponent } from './project-list.component';
import { ProjectDetailComponent } from './project-detail.component';
import { ProjectFormComponent } from './project-form.component';

export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    component: ProjectListComponent
  },
  {
    path: 'new',
    component: ProjectFormComponent
  },
  {
    path: ':id',
    component: ProjectDetailComponent
  },
  {
    path: ':id/edit',
    component: ProjectFormComponent
  }
];
