export interface Expense {
  id: string;
  projectId: string;
  description: string;
  amount: number;
  categoryId?: string;
  categoryName?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExpenseRequest {
  projectId: string;
  description: string;
  amount: number;
  categoryId?: string;
  date: string;
}

export interface UpdateExpenseRequest {
  description?: string;
  amount?: number;
  categoryId?: string;
  date?: string;
}
