import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddCategoryToExpenses1704000000008 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('expenses');
    const categoryColumn = table?.columns.find(c => c.name === 'category');
    if (!categoryColumn) {
      await queryRunner.addColumn(
        'expenses',
        new TableColumn({
          name: 'category',
          type: 'varchar',
          length: '100',
          isNullable: true,
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('expenses', 'category');
  }
}
