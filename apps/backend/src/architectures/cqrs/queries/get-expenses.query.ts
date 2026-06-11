export class GetExpensesQuery {
  constructor(
    public readonly projectId: string,
    public readonly userId: string,
  ) {}
}
