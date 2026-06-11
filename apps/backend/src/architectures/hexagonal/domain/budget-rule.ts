import { Money } from './money';

export class BudgetRule {
  static isOverBudget(totalSpent: Money, budget: Money): boolean {
    return totalSpent.isGreaterThan(budget);
  }

  static remainingBudget(totalSpent: Money, budget: Money): Money {
    if (totalSpent.isGreaterThan(budget)) {
      return Money.of(0);
    }
    return budget.add(totalSpent);
  }
}
