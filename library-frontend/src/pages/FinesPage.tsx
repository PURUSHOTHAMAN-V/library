import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { 
  DollarSign, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Search,
  Filter,
  Download,
  CreditCard,
  Calendar,
  User,
  Book,
  Plus,
  Edit3
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

interface Fine {
  id: number;
  userId: number;
  userEmail: string;
  userName: string;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  amount: number;
  daysOverdue: number;
  isPaid: boolean;
  createdAt: string;
  paidAt?: string;
  notes?: string;
}

const fineSchema = yup.object({
  userId: yup.number().required('User is required'),
  bookId: yup.number().required('Book is required'),
  amount: yup.number().min(0.01, 'Amount must be greater than 0').required('Amount is required'),
  daysOverdue: yup.number().min(1, 'Days overdue must be at least 1').required('Days overdue is required'),
  notes: yup.string().optional(),
});

const FinesPage: React.FC = () => {
  const { isAdmin, user } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingFine, setEditingFine] = useState<Fine | null>(null);

  // Get fines based on user role
  const { data: fines, isLoading: finesLoading } = useQuery(
    ['fines', searchTerm, statusFilter],
    () => {
      if (isAdmin) {
        return apiService.getAllFines();
      } else {
        return apiService.getUserFines();
      }
    }
  );

  // Get additional data for admin
  const { data: users } = useQuery(
    'all-users', 
    () => apiService.getAllUsers(),
    { enabled: isAdmin }
  );

  const { data: books } = useQuery(
    'all-books', 
    () => apiService.getAllBooks(),
    { enabled: isAdmin }
  );

  // Mutations for admin actions
  const createFineMutation = useMutation(
    (fineData: any) => apiService.createFine(fineData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('fines');
        toast.success('Fine created successfully');
        setShowCreateModal(false);
        reset();
      },
      onError: () => {
        toast.error('Failed to create fine');
      }
    }
  );

  const updateFineMutation = useMutation(
    ({ id, data }: { id: number; data: any }) => apiService.updateFine(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('fines');
        toast.success('Fine updated successfully');
        setEditingFine(null);
      },
      onError: () => {
        toast.error('Failed to update fine');
      }
    }
  );

  const payFineMutation = useMutation(
    (fineId: number) => apiService.payFine(fineId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('fines');
        toast.success('Fine marked as paid');
      },
      onError: () => {
        toast.error('Failed to process payment');
      }
    }
  );

  const payMyFineMutation = useMutation(
    (fineId: number) => apiService.payMyFine(fineId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('fines');
        toast.success('Payment processed successfully! Thank you.');
      },
      onError: (error: any) => {
        toast.error('Payment failed: ' + (error.message || 'Please try again'));
      }
    }
  );

  const payAllFinesMutation = useMutation(
    async (fineIds: number[]) => {
      for (const fineId of fineIds) {
        await apiService.payMyFine(fineId);
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('fines');
        toast.success('All fines paid successfully! Thank you.');
      },
      onError: (error: any) => {
        toast.error('Some payments failed: ' + (error.message || 'Please try again'));
      }
    }
  );

  const deleteFineMutation = useMutation(
    (fineId: number) => apiService.deleteFine(fineId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('fines');
        toast.success('Fine deleted successfully');
      },
      onError: () => {
        toast.error('Failed to delete fine');
      }
    }
  );

  // Form handling
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue
  } = useForm({
    resolver: yupResolver(fineSchema)
  });

  // Filter fines based on search and status
  const filteredFines = fines?.filter((fine: Fine) => {
    const matchesSearch = 
      fine.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fine.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fine.bookTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fine.bookAuthor?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'paid' && fine.isPaid) ||
      (statusFilter === 'unpaid' && !fine.isPaid);

    return matchesSearch && matchesStatus;
  }) || [];

  // Calculate statistics
  const totalFines = filteredFines.length;
  const paidFines = filteredFines.filter((fine: Fine) => fine.isPaid).length;
  const unpaidFines = filteredFines.filter((fine: Fine) => !fine.isPaid).length;
  const totalAmount = filteredFines.reduce((sum: number, fine: Fine) => sum + fine.amount, 0);
  const unpaidAmount = filteredFines
    .filter((fine: Fine) => !fine.isPaid)
    .reduce((sum: number, fine: Fine) => sum + fine.amount, 0);

  const onSubmit = (data: any) => {
    if (editingFine) {
      updateFineMutation.mutate({ id: editingFine.id, data });
    } else {
      createFineMutation.mutate(data);
    }
  };

  const handleEditFine = (fine: Fine) => {
    setEditingFine(fine);
    setValue('userId', fine.userId);
    setValue('bookId', fine.bookId);
    setValue('amount', fine.amount);
    setValue('daysOverdue', fine.daysOverdue);
    setValue('notes', fine.notes || '');
    setShowCreateModal(true);
  };

  if (finesLoading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAdmin ? 'Fine Management' : 'My Library Fines'}
          </h1>
          <p className="text-gray-600">
            {isAdmin 
              ? 'Manage library fines and track payments'
              : 'View and track your library fines and payment history'
            }
          </p>
        </div>
        {isAdmin ? (
          <button
            onClick={() => {
              setEditingFine(null);
              reset();
              setShowCreateModal(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Create Fine
          </button>
        ) : (
          unpaidFines > 0 && (
            <button
              onClick={() => {
                const unpaidFineIds = filteredFines
                  .filter((fine: Fine) => !fine.isPaid)
                  .map((fine: Fine) => fine.id);
                if (window.confirm(`Are you sure you want to pay all ${unpaidFines} outstanding fines totaling $${unpaidAmount.toFixed(2)}?`)) {
                  payAllFinesMutation.mutate(unpaidFineIds);
                }
              }}
              disabled={payAllFinesMutation.isLoading}
              className="btn-primary flex items-center gap-2"
            >
              {payAllFinesMutation.isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="h-5 w-5" />
                  Pay All Fines (${unpaidAmount.toFixed(2)})
                </>
              )}
            </button>
          )
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Amount</p>
              <p className="text-2xl font-bold text-gray-900">${totalAmount.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Unpaid Amount</p>
              <p className="text-2xl font-bold text-gray-900">${unpaidAmount.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Paid Fines</p>
              <p className="text-2xl font-bold text-gray-900">{paidFines}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Unpaid Fines</p>
              <p className="text-2xl font-bold text-gray-900">{unpaidFines}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder={isAdmin ? "Search by user, email, or book..." : "Search by book title or author..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'paid' | 'unpaid')}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
            <button className="btn-secondary flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Fines Table */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Fines ({filteredFines.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fine ID
                </th>
                {isAdmin && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Book
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Days Overdue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredFines.map((fine: Fine) => (
                <tr key={fine.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{fine.id}
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{fine.userName || 'N/A'}</div>
                      <div className="text-sm text-gray-500">{fine.userEmail}</div>
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{fine.bookTitle}</div>
                    <div className="text-sm text-gray-500">by {fine.bookAuthor}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm font-bold ${fine.isPaid ? 'text-green-600' : 'text-red-600'}`}>
                      ${fine.amount.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      {fine.daysOverdue} days
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      fine.isPaid 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {fine.isPaid ? (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Paid
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3 mr-1" />
                          Unpaid
                        </>
                      )}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>{new Date(fine.createdAt).toLocaleDateString()}</div>
                    {fine.paidAt && (
                      <div className="text-xs text-green-600">
                        Paid: {new Date(fine.paidAt).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {isAdmin ? (
                      <div className="flex space-x-2">
                        {!fine.isPaid && (
                          <button
                            onClick={() => payFineMutation.mutate(fine.id)}
                            className="text-green-600 hover:text-green-900"
                            title="Mark as Paid"
                          >
                            <CreditCard className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleEditFine(fine)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit Fine"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this fine?')) {
                              deleteFineMutation.mutate(fine.id);
                            }
                          }}
                          className="text-red-600 hover:text-red-900"
                          title="Delete Fine"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex justify-end">
                        {!fine.isPaid ? (
                          <button
                            onClick={() => {
                              if (window.confirm('Are you sure you want to pay this fine? This action cannot be undone.')) {
                                payMyFineMutation.mutate(fine.id);
                              }
                            }}
                            disabled={payMyFineMutation.isLoading}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Pay Fine"
                          >
                            {payMyFineMutation.isLoading ? (
                              <>
                                <svg className="animate-spin -ml-1 mr-1 h-3 w-3 text-white" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Processing...
                              </>
                            ) : (
                              <>
                                <CreditCard className="h-3 w-3 mr-1" />
                                Pay Now
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Paid
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredFines.length === 0 && (
            <div className="text-center py-12">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {isAdmin ? 'No fines found matching your criteria' : 'You have no library fines'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Fine Modal */}
      {showCreateModal && isAdmin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {editingFine ? 'Edit Fine' : 'Create New Fine'}
            </h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">User</label>
                <select
                  {...register('userId')}
                  className="input-field"
                  disabled={!!editingFine}
                >
                  <option value="">Select a user</option>
                  {users?.map((user: any) => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
                {errors.userId && (
                  <p className="mt-1 text-sm text-red-600">{errors.userId.message as string}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Book</label>
                <select
                  {...register('bookId')}
                  className="input-field"
                  disabled={!!editingFine}
                >
                  <option value="">Select a book</option>
                  {books?.map((book: any) => (
                    <option key={book.id} value={book.id}>
                      {book.title} by {book.author}
                    </option>
                  ))}
                </select>
                {errors.bookId && (
                  <p className="mt-1 text-sm text-red-600">{errors.bookId.message as string}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('amount')}
                  className="input-field"
                  placeholder="0.00"
                />
                {errors.amount && (
                  <p className="mt-1 text-sm text-red-600">{errors.amount.message as string}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Days Overdue</label>
                <input
                  type="number"
                  {...register('daysOverdue')}
                  className="input-field"
                  placeholder="1"
                />
                {errors.daysOverdue && (
                  <p className="mt-1 text-sm text-red-600">{errors.daysOverdue.message as string}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                <textarea
                  {...register('notes')}
                  className="input-field"
                  rows={3}
                  placeholder="Additional notes..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingFine(null);
                    reset();
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createFineMutation.isLoading || updateFineMutation.isLoading}
                  className="btn-primary"
                >
                  {(createFineMutation.isLoading || updateFineMutation.isLoading) ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    editingFine ? 'Update Fine' : 'Create Fine'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinesPage;