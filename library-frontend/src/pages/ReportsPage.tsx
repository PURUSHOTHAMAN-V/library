import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { FileText, Download, Search, Filter } from 'lucide-react';
import apiService from '../services/api';
import { BookReport } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';

const ReportsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'returned'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: allBooksReport, isLoading: allBooksLoading } = useQuery(
    ['reports-all', searchTerm],
    () => apiService.getBooksReport({ search: searchTerm, paginate: false }),
    { enabled: activeTab === 'all' }
  );

  const { data: pendingReport, isLoading: pendingLoading } = useQuery(
    ['reports-pending', searchTerm],
    () => apiService.getPendingReturnsReport({ search: searchTerm, paginate: false }),
    { enabled: activeTab === 'pending' }
  );

  const { data: returnedReport, isLoading: returnedLoading } = useQuery(
    ['reports-returned', searchTerm],
    () => apiService.getReturnedBooksReport({ search: searchTerm, paginate: false }),
    { enabled: activeTab === 'returned' }
  );

  const isLoading = allBooksLoading || pendingLoading || returnedLoading;

  const tabs = [
    { id: 'all' as const, name: 'All Books', description: 'Complete book inventory report' },
    { id: 'pending' as const, name: 'Pending Returns', description: 'Books awaiting return' },
    { id: 'returned' as const, name: 'Returned Books', description: 'Previously returned books' },
  ];

  const getCurrentData = () => {
    switch (activeTab) {
      case 'all':
        return allBooksReport;
      case 'pending':
        return pendingReport;
      case 'returned':
        return returnedReport;
      default:
        return null;
    }
  };

  const currentData = getCurrentData();
  
  // Backend returns PaginatedResponse<BookReport> with content property
  const books = currentData?.content || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-600">View book inventory and checkout reports</p>
        </div>
        <button className="btn-secondary">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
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

      {/* Report Content */}
      {isLoading ? (
        <LoadingSpinner className="min-h-64" />
      ) : (
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h3 className="text-lg font-medium text-gray-900">
              {tabs.find(tab => tab.id === activeTab)?.name} Report
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {tabs.find(tab => tab.id === activeTab)?.description}
            </p>
          </div>

          {books.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table-auto">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="table-header">Title</th>
                    <th className="table-header">Author</th>
                    <th className="table-header">ISBN</th>
                    <th className="table-header">Total Copies</th>
                    {activeTab === 'all' && (
                      <>
                        <th className="table-header">Checked Out</th>
                        <th className="table-header">Available</th>
                        <th className="table-header">Times Borrowed</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {books.map((book: BookReport) => (
                    <tr key={book.id}>
                      <td className="table-cell font-medium">{book.title}</td>
                      <td className="table-cell">{book.author}</td>
                      <td className="table-cell">{book.isbn}</td>
                      <td className="table-cell">{book.copies}</td>
                      {activeTab === 'all' && (
                        <>
                          <td className="table-cell">{book.checkedOutCount || 0}</td>
                          <td className="table-cell">{book.quantityLeft || book.copies}</td>
                          <td className="table-cell">{book.timesCheckedOutAndReturned || 0}</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No data available</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm 
                  ? 'No books match your search criteria.' 
                  : `No books found for ${tabs.find(tab => tab.id === activeTab)?.name.toLowerCase()}.`
                }
              </p>
            </div>
          )}
        </div>
      )}

      {/* Summary Stats */}
      {books.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{books.length}</p>
              <p className="text-sm text-gray-600">Total Books</p>
            </div>
          </div>
          <div className="card p-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {books.reduce((acc: number, book: BookReport) => acc + (book.copies || 0), 0)}
              </p>
              <p className="text-sm text-gray-600">Total Copies</p>
            </div>
          </div>
          {activeTab === 'all' && (
            <div className="card p-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {books.reduce((acc: number, book: BookReport) => acc + (book.timesCheckedOutAndReturned || 0), 0)}
                </p>
                <p className="text-sm text-gray-600">Total Checkouts</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportsPage;