import {
  IsNumber,
  IsString,
  IsOptional,
  IsDate,
  IsEnum,
  MaxLength,
  Allow,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';

export class CreateExpenseDto {
  @ApiProperty({ example: 5000 })
  @Type(() => Number)
  @IsNumber()
  amount: number;

  @ApiProperty({ example: 'Foundation materials' })
  @IsString()
  description: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    required: false,
  })
  @Allow()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value && value.trim() ? value.trim() : undefined))
  categoryId?: string;

  @ApiProperty({ example: '2024-01-15' })
  @Type(() => Date)
  @IsDate()
  date: Date;

  @ApiProperty({ example: 'ABC Construction', required: false })
  @Allow()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  vendor?: string;

  @ApiProperty({ example: 'https://example.com/receipt.pdf', required: false })
  @Allow()
  @IsOptional()
  @IsString()
  @MaxLength(512)
  receiptUrl?: string;
}

export class UpdateExpenseDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  amount?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @Allow()
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value && value.trim() ? value.trim() : undefined))
  categoryId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  date?: Date;

  @ApiProperty({ required: false })
  @Allow()
  @IsOptional()
  @IsString()
  vendor?: string;

  @ApiProperty({ required: false })
  @Allow()
  @IsOptional()
  @IsString()
  receiptUrl?: string;

  @ApiProperty({ enum: ['recorded', 'verified', 'disputed'], required: false })
  @IsOptional()
  @IsEnum(['recorded', 'verified', 'disputed'])
  status?: string;
}

export class ExpenseResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  projectId: string;

  @ApiProperty()
  amount: number;

  @ApiProperty({ required: false })
  categoryId?: string;

  @ApiProperty({ required: false })
  categoryName?: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  date: Date;

  @ApiProperty()
  vendor: string;

  @ApiProperty()
  receiptUrl: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
