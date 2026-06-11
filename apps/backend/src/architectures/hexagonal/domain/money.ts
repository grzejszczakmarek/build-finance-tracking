export class Money {
  private constructor(private readonly _amount: number) {
    if (!Number.isFinite(_amount) || _amount < 0) {
      throw new Error('Money amount must be a non-negative finite number');
    }
  }

  static of(value: number): Money {
    return new Money(value);
  }

  get amount(): number {
    return this._amount;
  }

  add(other: Money): Money {
    return new Money(this._amount + other._amount);
  }

  isGreaterThan(other: Money): boolean {
    return this._amount > other._amount;
  }
}
