export class GetTotalSpentQuery {
  constructor(
    public readonly projectId: string,
    public readonly userId: string,
  ) {}
}
