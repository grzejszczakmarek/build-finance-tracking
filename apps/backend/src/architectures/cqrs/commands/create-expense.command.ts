export class CreateExpenseCommand {
  constructor(
    public readonly projectId: string,
    public readonly amount: number,
    public readonly description: string,
    public readonly date: Date,
    public readonly userId: string,
    public readonly vendor?: string,
    public readonly receiptUrl?: string,
    public readonly categoryId?: string,
  ) {}
}
