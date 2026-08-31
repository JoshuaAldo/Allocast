import {
  AccountType,
  BudgetPeriod,
  CategoryType,
  GoalStatus,
  TransactionType,
} from '../enums/index.js';

export interface IUser {
  id: string;
  email: string;
  name: string;
  defaultCurrency: string;
  timezone: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface IAuthResponse {
  user: IUser;
}

export interface IJwtPayload {
  sub: string;
  email: string;
}

export interface IAccount {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  currency: string;
  initialBalance: string;
  currentBalance: string;
  icon?: string;
  color?: string;
  isArchived: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface ICategory {
  id: string;
  userId: string | null; // null for default system categories
  name: string;
  type: CategoryType;
  icon?: string;
  color?: string;
  isSystem: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface ITransaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: string;
  date: string; // ISO 8601 YYYY-MM-DD
  note?: string;
  sourceAccountId: string;
  destinationAccountId?: string | null; // used when type === TRANSFER
  categoryId?: string | null; // used when type === INCOME or EXPENSE
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface IBudget {
  id: string;
  userId: string;
  categoryId: string;
  amount: string;
  period: BudgetPeriod;
  startDate: string;
  endDate?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface IGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: string;
  currentAmount: string;
  targetDate?: string | null;
  status: GoalStatus;
  createdAt: string | Date;
  updatedAt: string | Date;
}
