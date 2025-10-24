import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { BookOpen, RotateCcw, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';
import apiService from '../services/api';
import { Book, CheckoutRequest } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';

const CheckoutsPage: React.FC = () => {
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  const { data: books, isLoading: booksLoading } = useQuery(
    ['available-books', searchTerm],
    () => apiService.getAvailableBooks({ search: searchTerm })
  );

  const checkoutMutation = useMutation(
    (checkoutRequest: CheckoutRequest) => apiService.checkoutBook(checkoutRequest),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('available-books');
        queryClient.invalidateQueries('dashboard-stats');
        setSelectedBookId(null);
        toast.success('Book checked out successfully!');
      },
      onError: (error: any) => {
        toast.error(error.message || 'Failed to checkout book');
      },
    }
  );

  const handleCheckout = (bookId: number) => {
    if (window.confirm('Are you sure you want to checkout this book?')) {
      checkoutMutation.mutate({ bookId });
    }
  };

  if (booksLoading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  const availableBooks = books || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Book Checkouts</h1>
        <p className="text-gray-600">Browse and checkout available books</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input
          type="text"
          placeholder="Search books..."
          className="input-field pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Available Books */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableBooks.map((book) => (
          <div key={book.id} className="card p-6">
            <div className="flex flex-col h-full">
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900 mb-2">{book.title}</h3>
                <p className="text-sm text-gray-600 mb-2">by {book.author}</p>
                <p className="text-sm text-gray-500 mb-2">ISBN: {book.isbn}</p>
                <p className="text-sm text-gray-500 mb-4">Published: {book.publishedAt}</p>
                <div className="flex items-center justify-between mb-4">
                  <span className="badge badge-success">
                    {book.copies} copies available
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleCheckout(book.id)}
                disabled={checkoutMutation.isLoading}
                className="btn-primary w-full"
              >
                {checkoutMutation.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <BookOpen className="h-4 w-4 mr-2" />
                    Checkout
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {availableBooks.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No books available</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm ? 'Try adjusting your search term.' : 'All books are currently checked out.'}
          </p>
        </div>
      )}

      {/* Note about returns */}
      <div className="card p-6 bg-blue-50 border-blue-200">
        <div className="flex">
          <div className="flex-shrink-0">
            <RotateCcw className="h-5 w-5 text-blue-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Book Returns
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                To return a book, please contact the librarian or use the physical return system.
                Returns are processed by library staff to ensure book condition verification.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutsPage;