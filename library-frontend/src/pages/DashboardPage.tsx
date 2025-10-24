import React from 'react';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, BarChart3, Clock, Settings, TrendingUp, BookMarked, DollarSign } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const DashboardPage: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  
  const { data: stats, isLoading: statsLoading } = useQuery(
    'dashboard-stats',
    () => apiService.getDashboardStats()
  );

  const { data: recentBooks, isLoading: booksLoading } = useQuery(
    'available-books',
    () => apiService.getAvailableBooks()
  );

  const { data: userCheckouts, isLoading: checkoutsLoading } = useQuery(
    'user-checkouts',
    () => apiService.getUserCheckouts(),
    { enabled: !isAdmin }
  );

  if (statsLoading || booksLoading || (!isAdmin && checkoutsLoading)) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  // Admin Dashboard
  if (isAdmin) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">Manage your library system and monitor activity</p>
        </div>

        {/* Admin Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Books</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalBooks || 0}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Available Books</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.availableBooks || 0}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BarChart3 className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Checkouts</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.activeCheckouts || 0}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-8 w-8 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Checkouts</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.totalCheckouts || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button 
                onClick={() => navigate('/books')}
                className="w-full btn-primary text-left flex items-center"
              >
                <BookOpen className="h-5 w-5 mr-3" />
                Manage Books
              </button>
              <button 
                onClick={() => navigate('/reports')}
                className="w-full btn-secondary text-left flex items-center"
              >
                <BarChart3 className="h-5 w-5 mr-3" />
                View All Reports
              </button>
              <button 
                onClick={() => navigate('/fines')}
                className="w-full btn-secondary text-left flex items-center"
              >
                <DollarSign className="h-5 w-5 mr-3" />
                Manage Fines
              </button>
              <button 
                onClick={() => navigate('/admin-analytics')}
                className="w-full btn-secondary text-left flex items-center"
              >
                <Settings className="h-5 w-5 mr-3" />
                System Analytics
              </button>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="text-sm text-gray-600">
                <p>• {stats?.totalBooks || 0} books in system</p>
                <p>• {stats?.activeCheckouts || 0} books currently checked out</p>
                <p>• {stats?.availableBooks || 0} books available for checkout</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // User Dashboard
  const activeCheckouts = userCheckouts?.filter(checkout => !checkout.returnDateTimeUtc) || [];
  const recentCheckouts = userCheckouts?.slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <p className="text-gray-600">Discover new books and manage your reading journey</p>
      </div>

      {/* User Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BookMarked className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">My Active Checkouts</p>
              <p className="text-2xl font-bold text-gray-900">{activeCheckouts.length}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Checkouts</p>
              <p className="text-2xl font-bold text-gray-900">{userCheckouts?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BookOpen className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Books Available</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.availableBooks || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* User Quick Actions and Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button 
              onClick={() => navigate('/checkouts')}
              className="w-full btn-primary text-left flex items-center"
            >
              <BookMarked className="h-5 w-5 mr-3" />
              Browse Books
            </button>
            <button 
              onClick={() => navigate('/my-checkouts')}
              className="w-full btn-secondary text-left flex items-center"
            >
              <Clock className="h-5 w-5 mr-3" />
              View My Checkouts
            </button>
            <button 
              onClick={() => navigate('/fines')}
              className="w-full btn-secondary text-left flex items-center"
            >
              <DollarSign className="h-5 w-5 mr-3" />
              View My Fines
            </button>
            <button 
              onClick={() => navigate('/reports')}
              className="w-full btn-secondary text-left flex items-center"
            >
              <BarChart3 className="h-5 w-5 mr-3" />
              View Reports
            </button>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">My Recent Checkouts</h3>
          {recentCheckouts.length > 0 ? (
            <div className="space-y-3">
              {recentCheckouts.map((checkout) => (
                <div key={checkout.checkoutId} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{checkout.bookTitle}</p>
                    <p className="text-xs text-gray-500">by {checkout.bookAuthor}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-2 py-1 rounded ${
                      checkout.returnDateTimeUtc 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {checkout.returnDateTimeUtc ? 'Returned' : 'Active'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No recent checkouts</p>
          )}
        </div>
      </div>

      {/* Available Books for User */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Popular Books Available</h3>
        </div>
        <div className="px-6 py-4">
          {recentBooks && recentBooks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentBooks.slice(0, 6).map((book) => (
                <div key={book.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <h4 className="font-medium text-gray-900 mb-1">{book.title}</h4>
                  <p className="text-sm text-gray-600 mb-2">by {book.author}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">ISBN: {book.isbn}</span>
                    <span className="badge badge-success text-xs">
                      {book.copies} available
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No books available for checkout</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
