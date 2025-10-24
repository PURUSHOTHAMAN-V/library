import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  Book,
  BookRequest,
  BookReport,
  Checkout,
  CheckoutRequest,
  PaginatedResponse,
  SearchFilters,
  DashboardStats,
  ApiError,
} from '../types';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8081/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle errors globally
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('currentUser');
          window.location.href = '/login';
        }

        const apiError = new ApiError(
          error.response?.data?.message || error.message || 'An error occurred',
          error.response?.status || 500,
          error.response?.data
        );

        return Promise.reject(apiError);
      }
    );
  }

  // Authentication APIs
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>('/auth/register', userData);
    return response.data;
  }

  async logout(): Promise<void> {
    await this.client.post('/auth/logout');
  }

  // Book APIs
  async getBooks(filters?: SearchFilters): Promise<Book[] | PaginatedResponse<Book>> {
    const params = new URLSearchParams();

    if (filters?.search) params.append('search', filters.search);
    if (filters?.paginate !== undefined) params.append('paginate', filters.paginate.toString());
    if (filters?.page !== undefined) params.append('page', filters.page.toString());
    if (filters?.size !== undefined) params.append('size', filters.size.toString());

    const response = await this.client.get<Book[] | PaginatedResponse<Book>>(`/books?${params}`);
    return response.data;
  }

  async getBook(id: number): Promise<Book> {
    const response = await this.client.get<Book>(`/books/${id}`);
    return response.data;
  }

  async createBook(book: BookRequest): Promise<Book> {
    const response = await this.client.post<Book>('/books', book);
    return response.data;
  }

  async updateBook(id: number, book: BookRequest): Promise<Book> {
    const response = await this.client.put<Book>(`/books/${id}`, book);
    return response.data;
  }

  async deleteBook(id: number): Promise<void> {
    await this.client.delete(`/books/${id}`);
  }

  // Checkout APIs
  async checkoutBook(checkoutRequest: CheckoutRequest): Promise<Checkout> {
    const response = await this.client.post<Checkout>('/checkouts', checkoutRequest);
    return response.data;
  }

  async returnBook(checkoutId: number): Promise<Checkout> {
    const response = await this.client.patch<Checkout>(`/checkouts/${checkoutId}`);
    return response.data;
  }

  // Get user's checkout history
  async getUserCheckouts(): Promise<Checkout[]> {
    try {
      // Try to get checkouts from a potential endpoint
      // If this fails, we'll return empty array
      const response = await this.client.get<Checkout[]>('/checkouts');
      return response.data;
    } catch (error) {
      console.log('No user checkouts endpoint available, returning empty array');
      return [];
    }
  }

  // Dashboard APIs
  async getDashboardStats(): Promise<DashboardStats> {
    // Since there's no dedicated dashboard endpoint, we'll fetch from reports
    const response = await this.client.get<PaginatedResponse<BookReport>>('/reports/books?size=1000');
    const books = response.data.content || [];
    
    const totalBooks = books.length;
    const totalCopies = books.reduce((acc, book) => acc + book.copies, 0);
    const checkedOutCount = books.reduce((acc, book) => acc + book.checkedOutCount, 0);
    const availableBooks = books.filter(book => book.quantityLeft > 0).length;
    
    return {
      totalBooks,
      availableBooks,
      totalCheckouts: checkedOutCount,
      activeCheckouts: checkedOutCount,
      overdueBooks: 0, // This would need a dedicated endpoint
    };
  }

  // Books for checkout (non-admin endpoint)
  async getAvailableBooks(filters?: SearchFilters): Promise<Book[]> {
    // Get books from reports endpoint and filter available ones
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    params.append('size', '1000'); // Get all books
    
    const response = await this.client.get<PaginatedResponse<BookReport>>(`/reports/books?${params}`);
    return response.data.content.filter(book => book.quantityLeft > 0).map(book => ({
      id: book.id,
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      publishedAt: '', // Not available in reports
      copies: book.quantityLeft, // Show available copies for checkout
      createdAt: '',
      updatedAt: ''
    }));
  }

  // Report APIs
  async getBooksReport(filters?: SearchFilters): Promise<PaginatedResponse<BookReport>> {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.page !== undefined) params.append('page', filters.page.toString());
    if (filters?.size !== undefined) params.append('size', filters.size.toString());

    const response = await this.client.get<PaginatedResponse<BookReport>>(`/reports/books?${params}`);
    return response.data;
  }

  async getPendingReturnsReport(filters?: SearchFilters): Promise<PaginatedResponse<BookReport>> {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.page !== undefined) params.append('page', filters.page.toString());
    if (filters?.size !== undefined) params.append('size', filters.size.toString());

    const response = await this.client.get<PaginatedResponse<BookReport>>(`/reports/books/pending-return?${params}`);
    return response.data;
  }

  async getReturnedBooksReport(filters?: SearchFilters): Promise<PaginatedResponse<BookReport>> {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.page !== undefined) params.append('page', filters.page.toString());
    if (filters?.size !== undefined) params.append('size', filters.size.toString());

    const response = await this.client.get<PaginatedResponse<BookReport>>(`/reports/books/returned?${params}`);
    return response.data;
  }

  // Fine Management APIs
  async getAllFines(): Promise<any[]> {
    const response = await this.client.get('/admin/fines');
    return response.data;
  }

  async getUserFines(): Promise<any[]> {
    const response = await this.client.get('/user/fines/all-fines');
    return response.data;
  }

  async createFine(fineData: any): Promise<any> {
    const response = await this.client.post('/admin/fines', fineData);
    return response.data;
  }

  async updateFine(id: number, fineData: any): Promise<any> {
    const response = await this.client.put(`/admin/fines/${id}`, fineData);
    return response.data;
  }

  async deleteFine(id: number): Promise<void> {
    await this.client.delete(`/admin/fines/${id}`);
  }

  async payFine(id: number): Promise<any> {
    const response = await this.client.patch(`/admin/fines/${id}/pay`);
    return response.data;
  }

  async payMyFine(id: number): Promise<any> {
    const response = await this.client.post(`/user/fines/pay/${id}`);
    return response.data;
  }

  async getAllUsers(): Promise<any[]> {
    const response = await this.client.get('/admin/users');
    return response.data;
  }

  async getAllBooks(): Promise<Book[]> {
    const response = await this.client.get('/books');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
