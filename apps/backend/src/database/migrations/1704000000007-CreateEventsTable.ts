import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateEventsTable1704000000007 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'events',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'gen_random_uuid()',
          },
          {
            name: 'eventType',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'aggregateId',
            type: 'uuid',
          },
          {
            name: 'aggregateType',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'payload',
            type: 'jsonb',
          },
          {
            name: 'metadata',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'timestamp',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'version',
            type: 'int',
          },
        ],
        uniques: [
          {
            columnNames: ['aggregateId', 'version'],
          },
        ],
      }),
    );

    await queryRunner.createIndex(
      'events',
      new TableIndex({
        columnNames: ['aggregateId'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('events');
  }
}
