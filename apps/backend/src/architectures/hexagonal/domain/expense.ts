import { Money } from './money';

export type ExpenseStatus = 'recorded' | 'verified' | 'disputed';

export class Expense {
  private _status: ExpenseStatus;

  constructor(
    public readonly id: string,
    public readonly projectId: string,
    private _amount: Money,
    public description: string,
    public readonly date: Date,
    public vendor: string | null,
    public receiptUrl: string | null,
    status: ExpenseStatus,
    public categoryId: string | null,
    public categoryName: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {
    this._status = status;
  }

  get amount(): Money {
    return this._amount;
  }

  get status(): ExpenseStatus {
    return this._status;
  }

  canBeModified(): boolean {
    return this._status !== 'disputed';
  }

  markAsVerified(): void {
    if (this._status === 'disputed') {
      throw new Error('Cannot verify a disputed expense');
    }
    this._status = 'verified';
  }

  markAsDisputed(): void {
    this._status = 'disputed';
  }

  updateAmount(amount: Money): void {
    if (!this.canBeModified()) {
      throw new Error('Cannot modify a disputed expense');
    }
    this._amount = amount;
  }

  static create(
    projectId: string,
    amount: Money,
    description: string,
    date: Date,
    vendor: string | null,
    receiptUrl: string | null,
    categoryId: string | null,
    id: string,
    now: Date,
  ): Expense {
    return new Expense(
      id,
      projectId,
      amount,
      description,
      date,
      vendor,
      receiptUrl,
      'recorded',
      categoryId,
      null,
      now,
      now,
    );
  }
}
