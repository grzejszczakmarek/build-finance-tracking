import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey, TableColumn } from 'typeorm';

export class CreateCategoriesTable1704000000009 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'categories',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'gen_random_uuid()',
          },
          {
            name: 'projectId',
            type: 'uuid',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'color',
            type: 'varchar',
            length: '7',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
        foreignKeys: [
          {
            columnNames: ['projectId'],
            referencedTableName: 'projects',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
      }),
    );

    await queryRunner.createIndex(
      'categories',
      new TableIndex({
        name: 'IDX_categories_project_name',
        columnNames: ['projectId', 'name'],
        isUnique: true,
      }),
    );

    // Add categoryId column to expenses table
    const expensesTable = await queryRunner.getTable('expenses');
    if (!expensesTable) return;
    const hasCategoryId = expensesTable.columns.find(
      (col) => col.name === 'categoryId',
    );
    if (!hasCategoryId) {
      await queryRunner.addColumn(
        'expenses',
        new TableColumn({
          name: 'categoryId',
          type: 'uuid',
          isNullable: true,
        }),
      );

      await queryRunner.createForeignKey(
        'expenses',
        new TableForeignKey({
          columnNames: ['categoryId'],
          referencedTableName: 'categories',
          referencedColumnNames: ['id'],
          onDelete: 'SET NULL',
        }),
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const expensesTable = await queryRunner.getTable('expenses');
    if (!expensesTable) return;
    const foreignKey = expensesTable.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('categoryId') !== -1,
    );
    if (foreignKey) {
      await queryRunner.dropForeignKey('expenses', foreignKey);
    }

    const categoryIdColumn = expensesTable.columns.find(
      (col) => col.name === 'categoryId',
    );
    if (categoryIdColumn) {
      await queryRunner.dropColumn('expenses', 'categoryId');
    }

    await queryRunner.dropTable('categories');
  }
}
