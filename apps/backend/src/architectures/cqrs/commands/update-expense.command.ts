export class UpdateExpenseCommand {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly amount?: number,
    public readonly description?: string,
    public readonly date?: Date,
    public readonly vendor?: string,
    public readonly receiptUrl?: string,
    public readonly categoryId?: string,
    public readonly status?: string,
  ) {}
}
