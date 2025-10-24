import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import apiService from '../services/api';
import { Book, BookRequest } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';

const BooksPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const queryClient = useQueryClient();

  const { data: books, isLoading } = useQuery(
    ['books', searchTerm],
    () => apiService.getBooks({ search: searchTerm, paginate: false })
  );

  const addBookMutation = useMutation(
    (book: BookRequest) => apiService.createBook(book),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('books');
        setShowAddForm(false);
        toast.success('Book added successfully!');
      },
      onError: (error: any) => {
        toast.error(error.message || 'Failed to add book');
      },
    }
  );

  const updateBookMutation = useMutation(
    ({ id, book }: { id: number; book: BookRequest }) => apiService.updateBook(id, book),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('books');
        setEditingBook(null);
        toast.success('Book updated successfully!');
      },
      onError: (error: any) => {
        toast.error(error.message || 'Failed to update book');
      },
    }
  );

  const deleteBookMutation = useMutation(
    (id: number) => apiService.deleteBook(id), {
    onSuccess: () => {
      queryClient.invalidateQueries('books');
      toast.success('Book deleted successfully!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete book');
    },
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<BookRequest>();
  const { register: registerEdit, handleSubmit: handleSubmitEdit, reset: resetEdit, setValue, formState: { errors: errorsEdit } } = useForm<BookRequest>();

  const onAddSubmit = (data: BookRequest) => {
    addBookMutation.mutate(data);
    reset();
  };

  const onEditSubmit = (data: BookRequest) => {
    if (editingBook) {
      updateBookMutation.mutate({ id: editingBook.id, book: data });
      resetEdit();
    }
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
    setValue('title', book.title);
    setValue('author', book.author);
    setValue('isbn', book.isbn);
    setValue('publishedAt', book.publishedAt);
    setValue('copies', book.copies);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      deleteBookMutation.mutate(id);
    }
  };

  if (isLoading) {
    return <LoadingSpinner className="min-h-screen" />;
  }

  const booksArray = Array.isArray(books) ? books : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Books Management</h1>
          <p className="text-gray-600">Manage your library's book collection</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Book
        </button>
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

      {/* Add Book Form */}
      {showAddForm && (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Book</h3>
          <form onSubmit={handleSubmit(onAddSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                {...register('title', { required: 'Title is required' })}
                className="input-field"
                placeholder="Book title"
              />
              {errors.title && <p className="text-red-600 text-sm mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
              <input
                {...register('author', { required: 'Author is required' })}
                className="input-field"
                placeholder="Author name"
              />
              {errors.author && <p className="text-red-600 text-sm mt-1">{errors.author.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label>
              <input
                {...register('isbn', { required: 'ISBN is required', pattern: { value: /^\d{10}$/, message: 'ISBN must be 10 digits' } })}
                className="input-field"
                placeholder="10-digit ISBN"
              />
              {errors.isbn && <p className="text-red-600 text-sm mt-1">{errors.isbn.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Published Date</label>
              <input
                {...register('publishedAt', { required: 'Published date is required' })}
                type="date"
                className="input-field"
              />
              {errors.publishedAt && <p className="text-red-600 text-sm mt-1">{errors.publishedAt.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Copies</label>
              <input
                {...register('copies', { required: 'Copies is required', min: { value: 1, message: 'Minimum 1 copy required' } })}
                type="number"
                className="input-field"
                placeholder="Number of copies"
              />
              {errors.copies && <p className="text-red-600 text-sm mt-1">{errors.copies.message}</p>}
            </div>
            <div className="md:col-span-2 flex gap-2">
              <button
                type="submit"
                disabled={addBookMutation.isLoading}
                className="btn-primary"
              >
                {addBookMutation.isLoading ? <LoadingSpinner size="sm" /> : 'Add Book'}
              </button>
              <button
                type="button"
                onClick={() => { setShowAddForm(false); reset(); }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Book Form */}
      {editingBook && (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Book</h3>
          <form onSubmit={handleSubmitEdit(onEditSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                {...registerEdit('title', { required: 'Title is required' })}
                className="input-field"
                placeholder="Book title"
              />
              {errorsEdit.title && <p className="text-red-600 text-sm mt-1">{errorsEdit.title.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
              <input
                {...registerEdit('author', { required: 'Author is required' })}
                className="input-field"
                placeholder="Author name"
              />
              {errorsEdit.author && <p className="text-red-600 text-sm mt-1">{errorsEdit.author.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label>
              <input
                {...registerEdit('isbn', { required: 'ISBN is required', pattern: { value: /^\d{10}$/, message: 'ISBN must be 10 digits' } })}
                className="input-field"
                placeholder="10-digit ISBN"
              />
              {errorsEdit.isbn && <p className="text-red-600 text-sm mt-1">{errorsEdit.isbn.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Published Date</label>
              <input
                {...registerEdit('publishedAt', { required: 'Published date is required' })}
                type="date"
                className="input-field"
              />
              {errorsEdit.publishedAt && <p className="text-red-600 text-sm mt-1">{errorsEdit.publishedAt.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Copies</label>
              <input
                {...registerEdit('copies', { required: 'Copies is required', min: { value: 1, message: 'Minimum 1 copy required' } })}
                type="number"
                className="input-field"
                placeholder="Number of copies"
              />
              {errorsEdit.copies && <p className="text-red-600 text-sm mt-1">{errorsEdit.copies.message}</p>}
            </div>
            <div className="md:col-span-2 flex gap-2">
              <button
                type="submit"
                disabled={updateBookMutation.isLoading}
                className="btn-primary"
              >
                {updateBookMutation.isLoading ? <LoadingSpinner size="sm" /> : 'Update Book'}
              </button>
              <button
                type="button"
                onClick={() => { setEditingBook(null); resetEdit(); }}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Books Table */}
      <div className="card overflow-hidden">
        <table className="table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th className="table-header">Title</th>
              <th className="table-header">Author</th>
              <th className="table-header">ISBN</th>
              <th className="table-header">Published</th>
              <th className="table-header">Copies</th>
              <th className="table-header">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {booksArray.map((book) => (
              <tr key={book.id}>
                <td className="table-cell font-medium">{book.title}</td>
                <td className="table-cell">{book.author}</td>
                <td className="table-cell">{book.isbn}</td>
                <td className="table-cell">{book.publishedAt}</td>
                <td className="table-cell">{book.copies}</td>
                <td className="table-cell">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(book)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(book.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {booksArray.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No books found
          </div>
        )}
      </div>
    </div>
  );
};

export default BooksPage;