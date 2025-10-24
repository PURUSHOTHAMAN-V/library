import React from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { BookOpen, RotateCcw, Calendar } from 'lucide-react';
import { toast } from 'react-hot-toast';
import apiService from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const UserCheckoutsPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: checkouts, isLoading } = useQuery(
    'user-checkouts',
    () => apiService.getUserCheckouts()
  );

  const returnBookMutation = useMutation(
    (checkoutId: number) => apiService.returnBook(checkoutId), {
    onSuccess: () => {
      queryClient.invalidateQueries('user-checkouts');
      toast.success('Book returned successfully!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to return book');
    },
  });

  const handleReturnBook = (checkoutId: number) => {
    if (window.confirm('Are you sure you want to return this book?')) {
      returnBookMutation.mutate(checkoutId);
    }
  };

  if (isLoading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  const activeCheckouts = checkouts?.filter(checkout => !checkout.returnDateTimeUtc) || [];
  const returnedCheckouts = checkouts?.filter(checkout => checkout.returnDateTimeUtc) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Checkouts</h1>
        <p className="text-gray-600">Manage your book checkouts and returns</p>
      </div>

      {/* Active Checkouts */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200 bg-blue-50">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <BookOpen className="h-5 w-5 mr-2 text-blue-600" />
            Active Checkouts ({activeCheckouts.length})
          </h3>
        </div>
        <div className="px-6 py-4">
          {activeCheckouts.length > 0 ? (
            <div className="space-y-4">
              {activeCheckouts.map((checkout) => (
                <div key={checkout.checkoutId} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{checkout.bookTitle}</h4>
                    <p className="text-sm text-gray-600">by {checkout.bookAuthor}</p>
                    <p className="text-sm text-gray-500">ISBN: {checkout.bookIsbn}</p>
                    <div className="flex items-center mt-2 text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      Checked out: {new Date(checkout.checkoutDateTimeUtc).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="ml-4">
                    <button
                      onClick={() => handleReturnBook(checkout.checkoutId)}
                      disabled={returnBookMutation.isLoading}
                      className="btn-secondary flex items-center"
                    >
                      {returnBookMutation.isLoading ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <>
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Return Book
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No active checkouts</h3>
              <p className="mt-1 text-sm text-gray-500">
                You don't have any books currently checked out.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Checkout History */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200 bg-green-50">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <RotateCcw className="h-5 w-5 mr-2 text-green-600" />
            Checkout History ({returnedCheckouts.length})
          </h3>
        </div>
        <div className="px-6 py-4">
          {returnedCheckouts.length > 0 ? (
            <div className="space-y-4">
              {returnedCheckouts.slice(0, 10).map((checkout) => (
                <div key={checkout.checkoutId} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{checkout.bookTitle}</h4>
                    <p className="text-sm text-gray-600">by {checkout.bookAuthor}</p>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Checked out: {new Date(checkout.checkoutDateTimeUtc).toLocaleDateString()}
                      </div>
                      <div className="flex items-center">
                        <RotateCcw className="h-4 w-4 mr-1" />
                        Returned: {checkout.returnDateTimeUtc ? new Date(checkout.returnDateTimeUtc).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                  </div>
                  <div className="ml-4">
                    <span className="badge badge-success">Returned</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <RotateCcw className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No checkout history</h3>
              <p className="mt-1 text-sm text-gray-500">
                You haven't returned any books yet.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserCheckoutsPage;