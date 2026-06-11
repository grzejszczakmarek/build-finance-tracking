import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ProjectService } from '../../shared/services/project.service';
import { Project } from '../../shared/models';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './project-form.component.html',
  styleUrls: ['./project-form.component.scss']
})
export class ProjectFormComponent implements OnInit {
  form!: FormGroup;
  loading = signal(false);
  submitted = signal(false);
  error = signal('');
  isEdit = signal(false);
  projectId: string | null = null;
  project = signal<Project | null>(null);

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService
  ) {}

  ngOnInit(): void {
    this.form = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['']
    });

    this.projectId = this.route.snapshot.paramMap.get('id');

    if (this.projectId) {
      this.isEdit.set(true);
      this.loadProject();
    }
  }

  get f() {
    return this.form.controls;
  }

  loadProject(): void {
    if (!this.projectId) return;

    this.loading.set(true);
    this.projectService.getProject(this.projectId).subscribe({
      next: (project) => {
        this.project.set(project);
        this.form.patchValue({
          name: project.name,
          description: project.description
        });
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load project');
        this.loading.set(false);
      }
    });
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.error.set('');

    if (this.form.invalid) {
      return;
    }

    this.loading.set(true);

    const request = this.isEdit() && this.projectId
      ? this.projectService.updateProject(this.projectId, this.form.value)
      : this.projectService.createProject(this.form.value);

    request.subscribe({
      next: (project) => {
        this.router.navigate(['/projects', project.id]);
      },
      error: (error) => {
        this.error.set(error.message || (this.isEdit() ? 'Failed to update project' : 'Failed to create project'));
        this.loading.set(false);
      }
    });
  }
}
