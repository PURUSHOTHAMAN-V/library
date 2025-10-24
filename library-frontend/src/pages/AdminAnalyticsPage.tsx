import React from 'react';
import { useQuery } from 'react-query';
import { BarChart3, TrendingUp, Users, BookOpen, Clock, Target } from 'lucide-react';
import apiService from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminAnalyticsPage: React.FC = () => {
  const { data: stats, isLoading: statsLoading } = useQuery(
    'admin-stats',
    () => apiService.getDashboardStats()
  );

  const { data: reportsData, isLoading: reportsLoading } = useQuery(
    'analytics-reports',
    () => apiService.getBooksReport({ size: 1000 })
  );

  if (statsLoading || reportsLoading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  const books = reportsData?.content || [];
  const mostCheckedOut = books
    .sort((a, b) => b.timesCheckedOutAndReturned - a.timesCheckedOutAndReturned)
    .slice(0, 5);

  const mostAvailable = books
    .filter(book => book.quantityLeft > 0)
    .sort((a, b) => b.quantityLeft - a.quantityLeft)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">System Analytics</h1>
        <p className="text-gray-600">Advanced insights and system performance metrics</p>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BookOpen className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium opacity-90">Collection Size</p>
              <p className="text-2xl font-bold">{stats?.totalBooks || 0}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-gradient-to-r from-green-500 to-green-600 text-white">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Target className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium opacity-90">Utilization Rate</p>
              <p className="text-2xl font-bold">
                {stats?.totalBooks ? Math.round((stats.activeCheckouts / stats.totalBooks) * 100) : 0}%
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-gradient-to-r from-purple-500 to-purple-600 text-white">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium opacity-90">Total Circulation</p>
              <p className="text-2xl font-bold">{stats?.totalCheckouts || 0}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium opacity-90">Current Checkouts</p>
              <p className="text-2xl font-bold">{stats?.activeCheckouts || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Popular Books */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
              Most Popular Books
            </h3>
          </div>
          <div className="p-6">
            {mostCheckedOut.length > 0 ? (
              <div className="space-y-4">
                {mostCheckedOut.map((book, index) => (
                  <div key={book.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                        <span className="text-sm font-medium text-blue-600">#{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{book.title}</p>
                        <p className="text-sm text-gray-500">by {book.author}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{book.timesCheckedOutAndReturned}</p>
                      <p className="text-sm text-gray-500">checkouts</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No circulation data available</p>
            )}
          </div>
        </div>

        {/* Most Available Books */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <BookOpen className="h-5 w-5 mr-2 text-green-600" />
              Most Available Books
            </h3>
          </div>
          <div className="p-6">
            {mostAvailable.length > 0 ? (
              <div className="space-y-4">
                {mostAvailable.map((book, index) => (
                  <div key={book.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                        <span className="text-sm font-medium text-green-600">#{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{book.title}</p>
                        <p className="text-sm text-gray-500">by {book.author}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{book.quantityLeft}</p>
                      <p className="text-sm text-gray-500">available</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No availability data</p>
            )}
          </div>
        </div>
      </div>

      {/* System Health Indicators */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
            System Health Overview
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {stats?.availableBooks || 0}
              </div>
              <p className="text-sm font-medium text-gray-900">Books Available</p>
              <p className="text-xs text-gray-500">Ready for checkout</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats?.activeCheckouts || 0}
              </div>
              <p className="text-sm font-medium text-gray-900">Active Loans</p>
              <p className="text-xs text-gray-500">Currently checked out</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {books.filter(book => book.quantityLeft === 0).length}
              </div>
              <p className="text-sm font-medium text-gray-900">Fully Utilized</p>
              <p className="text-xs text-gray-500">No copies available</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;