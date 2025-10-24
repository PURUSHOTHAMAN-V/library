import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { BookOpen, Clock, Calendar, Star, TrendingUp, Award, Search, Filter } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const UserReadingHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'completed' | 'active'>('all');

  const { data: checkouts, isLoading } = useQuery(
    'user-reading-history',
    () => apiService.getUserCheckouts()
  );

  const { data: availableBooks } = useQuery(
    'available-books',
    () => apiService.getAvailableBooks()
  );

  if (isLoading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  const userCheckouts = checkouts || [];
  const activeCheckouts = userCheckouts.filter(checkout => !checkout.returnDateTimeUtc);
  const completedCheckouts = userCheckouts.filter(checkout => checkout.returnDateTimeUtc);

  // Filter based on search and filter type
  const filteredCheckouts = userCheckouts.filter(checkout => {
    const matchesSearch = checkout.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         checkout.bookAuthor.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterType === 'active') return matchesSearch && !checkout.returnDateTimeUtc;
    if (filterType === 'completed') return matchesSearch && checkout.returnDateTimeUtc;
    return matchesSearch;
  });

  // Calculate reading stats
  const totalBooksRead = completedCheckouts.length;
  const currentlyReading = activeCheckouts.length;
  const averageReadingTime = completedCheckouts.length > 0 
    ? Math.round(completedCheckouts.reduce((acc, checkout) => {
        const checkoutDate = new Date(checkout.checkoutDateTimeUtc);
        const returnDate = new Date(checkout.returnDateTimeUtc!);
        const days = Math.ceil((returnDate.getTime() - checkoutDate.getTime()) / (1000 * 60 * 60 * 24));
        return acc + days;
      }, 0) / completedCheckouts.length)
    : 0;

  const getReadingLevel = (booksRead: number) => {
    if (booksRead >= 50) return { level: 'Master Reader', color: 'text-purple-600', bgColor: 'bg-purple-100' };
    if (booksRead >= 25) return { level: 'Avid Reader', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    if (booksRead >= 10) return { level: 'Regular Reader', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (booksRead >= 5) return { level: 'Casual Reader', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { level: 'New Reader', color: 'text-gray-600', bgColor: 'bg-gray-100' };
  };

  const readingLevel = getReadingLevel(totalBooksRead);

  return (
    <div className="space-y-6">
      {/* Header with User Reading Profile */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-xl p-6 text-white">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div className="mb-4 md:mb-0">
            <h1 className="text-2xl font-bold mb-2">My Reading Journey</h1>
            <p className="opacity-90">Track your reading progress and discover new favorites</p>
            <div className="flex items-center mt-3">
              <Award className="h-5 w-5 mr-2" />
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${readingLevel.bgColor} ${readingLevel.color}`}>
                {readingLevel.level}
              </span>
            </div>
          </div>
          <div className="bg-white/20 rounded-lg p-4 backdrop-blur">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 mr-3" />
              <div>
                <p className="text-sm opacity-90">Books Read</p>
                <p className="text-2xl font-bold">{totalBooksRead}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reading Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center">
            <div className="p-3 bg-blue-500 rounded-lg">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-blue-800">Total Books Read</p>
              <p className="text-2xl font-bold text-blue-900">{totalBooksRead}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center">
            <div className="p-3 bg-green-500 rounded-lg">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-green-800">Currently Reading</p>
              <p className="text-2xl font-bold text-green-900">{currentlyReading}</p>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center">
            <div className="p-3 bg-purple-500 rounded-lg">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-purple-800">Avg. Reading Time</p>
              <p className="text-2xl font-bold text-purple-900">{averageReadingTime}d</p>
            </div>
          </div>
        </div>

        <div className="card p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <div className="flex items-center">
            <div className="p-3 bg-orange-500 rounded-lg">
              <Calendar className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-orange-800">This Month</p>
              <p className="text-2xl font-bold text-orange-900">
                {userCheckouts.filter(c => {
                  const checkoutDate = new Date(c.checkoutDateTimeUtc);
                  const now = new Date();
                  return checkoutDate.getMonth() === now.getMonth() && checkoutDate.getFullYear() === now.getFullYear();
                }).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search your books..."
              className="input-field pl-10 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="input-field"
            >
              <option value="all">All Books</option>
              <option value="active">Currently Reading</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reading History */}
      <div className="card">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Reading History</h3>
        </div>
        
        {filteredCheckouts.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {filteredCheckouts.map((checkout) => (
              <div key={checkout.checkoutId} className="p-6 hover:bg-gray-50 transition-colors duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 w-16 h-20 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-lg flex items-center justify-center mr-4">
                        <BookOpen className="h-8 w-8 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-medium text-gray-900 mb-1">{checkout.bookTitle}</h4>
                        <p className="text-sm text-gray-600 mb-2">by {checkout.bookAuthor}</p>
                        <p className="text-xs text-gray-500 mb-3">ISBN: {checkout.bookIsbn}</p>
                        
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <div className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            Started: {new Date(checkout.checkoutDateTimeUtc).toLocaleDateString()}
                          </div>
                          {checkout.returnDateTimeUtc && (
                            <div className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              Finished: {new Date(checkout.returnDateTimeUtc).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      checkout.returnDateTimeUtc 
                        ? 'bg-green-100 text-green-800 border border-green-200'
                        : 'bg-blue-100 text-blue-800 border border-blue-200'
                    }`}>
                      {checkout.returnDateTimeUtc ? (
                        <>
                          <Award className="h-3 w-3 mr-1" />
                          Completed
                        </>
                      ) : (
                        <>
                          <Clock className="h-3 w-3 mr-1" />
                          Reading
                        </>
                      )}
                    </span>
                    
                    {checkout.returnDateTimeUtc && (
                      <div className="mt-2 text-xs text-gray-500">
                        {Math.ceil((new Date(checkout.returnDateTimeUtc).getTime() - new Date(checkout.checkoutDateTimeUtc).getTime()) / (1000 * 60 * 60 * 24))} days
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No books found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm ? 'Try adjusting your search term.' : 'Start your reading journey by checking out some books!'}
            </p>
          </div>
        )}
      </div>

      {/* Reading Achievements */}
      {totalBooksRead > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Reading Achievements</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-lg border-2 ${totalBooksRead >= 5 ? 'bg-yellow-50 border-yellow-200' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center">
                <Award className={`h-6 w-6 mr-2 ${totalBooksRead >= 5 ? 'text-yellow-600' : 'text-gray-400'}`} />
                <div>
                  <p className="font-medium text-gray-900">First Steps</p>
                  <p className="text-sm text-gray-500">Read 5 books</p>
                </div>
              </div>
            </div>
            
            <div className={`p-4 rounded-lg border-2 ${totalBooksRead >= 15 ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center">
                <Star className={`h-6 w-6 mr-2 ${totalBooksRead >= 15 ? 'text-blue-600' : 'text-gray-400'}`} />
                <div>
                  <p className="font-medium text-gray-900">Book Lover</p>
                  <p className="text-sm text-gray-500">Read 15 books</p>
                </div>
              </div>
            </div>
            
            <div className={`p-4 rounded-lg border-2 ${totalBooksRead >= 30 ? 'bg-purple-50 border-purple-200' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center">
                <TrendingUp className={`h-6 w-6 mr-2 ${totalBooksRead >= 30 ? 'text-purple-600' : 'text-gray-400'}`} />
                <div>
                  <p className="font-medium text-gray-900">Reading Champion</p>
                  <p className="text-sm text-gray-500">Read 30 books</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserReadingHistoryPage;