// User and Authentication Types
export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  roleId: number;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  expiresAt: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

// Book Types
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publishedAt: string;
  copies: number;
  createdAt: string;
  updatedAt: string;
}

export interface BookRequest {
  title: string;
  author: string;
  isbn: string;
  publishedAt: string; // Frontend will send YYYY-MM-DD format
  copies: number;
}

export interface BookReport {
  id: number;
  title: string;
  author: string;
  isbn: string;
  copies: number;
  checkedOutCount: number;
  quantityLeft: number;
  timesCheckedOutAndReturned: number;
}

// Checkout Types
export interface Checkout {
  checkoutId: number;
  userId: number;
  bookId: number;
  checkoutPersonName: string;
  checkoutPersonEmailAddress: string;
  bookTitle: string;
  bookAuthor: string;
  bookIsbn: string;
  checkoutDateTimeUtc: string;
  returnDateTimeUtc?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutRequest {
  bookId: number;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
}

export interface ErrorResponse {
  message: string;
  errors?: string[];
}

// Dashboard/Report Types
export interface DashboardStats {
  totalBooks: number;
  availableBooks: number;
  totalCheckouts: number;
  activeCheckouts: number;
  overdueBooks: number;
}

// Form Types
export interface SearchFilters {
  search?: string;
  page?: number;
  size?: number;
  paginate?: boolean;
}

// Role Constants
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

// API Error
export class ApiError extends Error {
  status: number;
  data?: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = 'ApiError';
  }
}