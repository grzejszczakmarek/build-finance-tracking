export class ExpenseCreatedEvent {
  constructor(
    public readonly expenseId: string,
    public readonly projectId: string,
    public readonly amount: number,
    public readonly description: string,
    public readonly timestamp: Date,
  ) {}
}
