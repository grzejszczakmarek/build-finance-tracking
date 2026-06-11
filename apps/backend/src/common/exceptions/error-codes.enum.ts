export enum ErrorCode {
  // Auth Errors (1xxx)
  AUTH_INVALID_CREDENTIALS = 'AUTH_001',
  AUTH_USER_NOT_FOUND = 'AUTH_002',
  AUTH_UNAUTHORIZED = 'AUTH_003',
  AUTH_TOKEN_EXPIRED = 'AUTH_004',
  AUTH_EMAIL_EXISTS = 'AUTH_005',
  AUTH_USER_ALREADY_EXISTS = 'AUTH_006',

  // Projects (2xxx)
  PROJECT_NOT_FOUND = 'PROJECT_001',
  PROJECT_INVALID_STATUS = 'PROJECT_002',
  PROJECT_FORBIDDEN = 'PROJECT_003',
  PROJECT_DELETE_ERROR = 'PROJECT_004',

  // Categories (3xxx)
  CATEGORY_NOT_FOUND = 'CATEGORY_001',
  CATEGORY_DUPLICATE_NAME = 'CATEGORY_002',
  CATEGORY_FORBIDDEN = 'CATEGORY_003',
  CATEGORY_DELETE_ERROR = 'CATEGORY_004',

  // Expenses (4xxx)
  EXPENSE_NOT_FOUND = 'EXPENSE_001',
  EXPENSE_INVALID_DATE = 'EXPENSE_003',
  EXPENSE_DELETE_ERROR = 'EXPENSE_004',

  // Validation (5xxx)
  VALIDATION_FAILED = 'VALIDATION_001',
  INVALID_INPUT = 'VALIDATION_002',
  MISSING_REQUIRED_FIELD = 'VALIDATION_003',

  // System (9xxx)
  INTERNAL_SERVER_ERROR = 'SYSTEM_001',
  DATABASE_ERROR = 'SYSTEM_002',
  EXTERNAL_SERVICE_ERROR = 'SYSTEM_003',
}

export const ErrorMessages: Record<ErrorCode, string> = {
  [ErrorCode.AUTH_INVALID_CREDENTIALS]: 'Invalid email or password',
  [ErrorCode.AUTH_USER_NOT_FOUND]: 'User not found',
  [ErrorCode.AUTH_UNAUTHORIZED]: 'Unauthorized access',
  [ErrorCode.AUTH_TOKEN_EXPIRED]: 'Token has expired',
  [ErrorCode.AUTH_EMAIL_EXISTS]: 'Email already exists',
  [ErrorCode.AUTH_USER_ALREADY_EXISTS]: 'User already exists',

  [ErrorCode.PROJECT_NOT_FOUND]: 'Project not found',
  [ErrorCode.PROJECT_INVALID_STATUS]: 'Invalid project status',
  [ErrorCode.PROJECT_FORBIDDEN]: 'You do not have permission to access this project',
  [ErrorCode.PROJECT_DELETE_ERROR]: 'Could not delete project',

  [ErrorCode.CATEGORY_NOT_FOUND]: 'Category not found',
  [ErrorCode.CATEGORY_DUPLICATE_NAME]: 'A category with this name already exists in this project',
  [ErrorCode.CATEGORY_FORBIDDEN]: 'You do not have permission to access this category',
  [ErrorCode.CATEGORY_DELETE_ERROR]: 'Could not delete category',

  [ErrorCode.EXPENSE_NOT_FOUND]: 'Expense not found',
  [ErrorCode.EXPENSE_INVALID_DATE]: 'Invalid expense date',
  [ErrorCode.EXPENSE_DELETE_ERROR]: 'Could not delete expense',

  [ErrorCode.VALIDATION_FAILED]: 'Validation failed',
  [ErrorCode.INVALID_INPUT]: 'Invalid input provided',
  [ErrorCode.MISSING_REQUIRED_FIELD]: 'Missing required field',

  [ErrorCode.INTERNAL_SERVER_ERROR]: 'Internal server error',
  [ErrorCode.DATABASE_ERROR]: 'Database error occurred',
  [ErrorCode.EXTERNAL_SERVICE_ERROR]: 'External service error',
};
