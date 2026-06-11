import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ProjectService } from '../../shared/services/project.service';
import { ExpenseService } from '../../shared/services/expense.service';
import { CategoryService } from '../../shared/services/category.service';
import { Project, Expense, Category } from '../../shared/models';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './project-detail.component.html',
  styleUrls: ['./project-detail.component.scss']
})
export class ProjectDetailComponent implements OnInit {
  projectId: string | null = null;
  project = signal<Project | null>(null);
  expenses = signal<Expense[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  error = signal('');

  showExpenseForm = signal(false);
  expenseForm!: FormGroup;
  expenseSubmitting = signal(false);
  expenseError = signal('');

  showCategoryForm = signal(false);
  categoryForm!: FormGroup;
  categorySubmitting = signal(false);
  categoryError = signal('');

  totalSpent = computed(() =>
    this.expenses().reduce((sum, e) => sum + e.amount, 0)
  );

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private formBuilder: FormBuilder,
    private projectService: ProjectService,
    private expenseService: ExpenseService,
    private categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id');
    if (!this.projectId) {
      this.router.navigate(['/projects']);
      return;
    }

    this.expenseForm = this.formBuilder.group({
      description: ['', Validators.required],
      amount: [0, [Validators.required, Validators.min(0.01)]],
      categoryId: [''],
      date: [new Date().toISOString().split('T')[0], Validators.required]
    });

    this.categoryForm = this.formBuilder.group({
      name: ['', Validators.required],
      color: ['#3498db']
    });

    this.loadProject();
  }

  loadProject(): void {
    if (!this.projectId) return;
    this.loading.set(true);
    this.error.set('');

    this.projectService.getProject(this.projectId).subscribe({
      next: (project) => {
        this.project.set(project);
        this.loadCategories();
        this.loadExpenses();
      },
      error: () => {
        this.error.set('Failed to load project');
        this.loading.set(false);
      }
    });
  }

  loadExpenses(): void {
    if (!this.projectId) return;

    this.expenseService.getExpenses(this.projectId).subscribe({
      next: (expenses) => {
        this.expenses.set(expenses);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  loadCategories(): void {
    if (!this.projectId) return;

    this.categoryService.getCategories(this.projectId).subscribe({
      next: (categories) => {
        this.categories.set(categories);
      }
    });
  }

  onCreateExpense(): void {
    if (this.expenseForm.invalid || !this.projectId) return;
    this.expenseSubmitting.set(true);
    this.expenseError.set('');

    const formValue = this.expenseForm.value;
    const payload: any = {
      description: formValue.description,
      amount: formValue.amount,
      date: formValue.date
    };
    if (formValue.categoryId) {
      payload.categoryId = formValue.categoryId;
    }

    this.expenseService.createExpense(this.projectId, payload).subscribe({
      next: (expense) => {
        this.expenses.update(existing => [...existing, expense]);
        this.showExpenseForm.set(false);
        this.expenseForm.reset({
          date: new Date().toISOString().split('T')[0]
        });
        this.expenseSubmitting.set(false);
      },
      error: (err) => {
        this.expenseError.set(err.message || 'Failed to create expense');
        this.expenseSubmitting.set(false);
      }
    });
  }

  onDeleteExpense(expenseId: string): void {
    if (!confirm('Delete this expense?')) return;
    this.expenseService.deleteExpense(expenseId).subscribe({
      next: () => {
        this.expenses.update(existing => existing.filter(e => e.id !== expenseId));
      }
    });
  }

  onCreateCategory(): void {
    if (this.categoryForm.invalid || !this.projectId) return;
    this.categorySubmitting.set(true);
    this.categoryError.set('');

    this.categoryService.createCategory(this.projectId, this.categoryForm.value).subscribe({
      next: (category) => {
        this.categories.update(existing => [...existing, category]);
        this.categoryForm.reset({ color: '#3498db' });
        this.categorySubmitting.set(false);
      },
      error: (err) => {
        this.categoryError.set(err.message || 'Failed to create category');
        this.categorySubmitting.set(false);
      }
    });
  }

  onDeleteCategory(categoryId: string): void {
    if (!this.projectId) return;
    if (!confirm('Delete this category? Expenses using it will become uncategorized.')) return;
    this.categoryService.deleteCategory(this.projectId, categoryId).subscribe({
      next: () => {
        this.categories.update(existing => existing.filter(c => c.id !== categoryId));
      },
      error: (err) => {
        this.categoryError.set(err.message || 'Failed to delete category');
      }
    });
  }
}
