import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { ArrowLeft, Star, ShoppingCart, Heart, Share2 } from 'lucide-react';
import { booksAPI, reviewsAPI } from '../services/api';
import { Book, Review } from '../types';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';

const BookDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');

  const { data: book, isLoading, error } = useQuery(
    ['book', id],
    () => booksAPI.getById(Number(id)),
    {
      enabled: !!id
    }
  );

  const { data: reviewsData } = useQuery(
    ['reviews', id],
    () => reviewsAPI.getBookReviews(Number(id)),
    {
      enabled: !!id
    }
  );

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }

    if (!book) {
      toast.error('Book not found');
      return;
    }

    try {
      await addToCart(book.id, quantity);
      toast.success(`${book.title} added to cart!`);
    } catch (summary) {
      toast.error('Failed to add book to cart');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Book not found.</p>
        <button
          onClick={() => navigate('/books')}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Back to Books
        </button>
      </div>
    );
  }

  const bookData: Book = book;
  const reviews: Review[] = reviewsData?.reviews || [];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate('/books')}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Back to Books
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Book Image */}
        <div className="space-y-4">
          <div className="aspect-w-3 aspect-h-4">
            <img
              src={bookData.cover_image_url || '/placeholder-book.jpg'}
              alt={bookData.title}
              className="w-full h-96 object-cover rounded-lg shadow-lg"
            />
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              disabled={bookData.stock_quantity === 0}
              className="flex-1 flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              {bookData.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            
            <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Heart className="h-5 w-5 text-gray-600" />
            </button>
            
            <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Share2 className="h-5 w-5 text-gray-600" />
            </button>
          </div>

          {/* Quantity Selector */}
          {bookData.stock_quantity > 0 && (
            <div className="flex items-center gap-4">
              <label className="text-gray-700 font-medium">Quantity:</label>
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {[...Array(Math.min(10, bookData.stock_quantity))].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Book Information */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{bookData.title}</h1>
            <p className="text-xl text-gray-600 mb-4">by {bookData.author}</p>
            
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`h-5 w-5 ${i < 4 ? 'fill-current' : ''}`} />
                ))}
                <span className="ml-2 text-gray-600">4.5 (24 reviews)</span>
              </div>
            </div>

            <div className="text-3xl font-bold text-blue-600 mb-4">
              ${bookData.price.toFixed(2)}
            </div>

            <div className="text-gray-600 mb-4">
              <p><strong>ISBN:</strong> {bookData.isbn || 'N/A'}</p>
              <p><strong>Publication Year:</strong> {bookData.publication_year || 'N/A'}</p>
              <p><strong>Stock:</strong> {bookData.stock_quantity} available</p>
            </div>
          </div>

          {/* Tabs */}
          <div>
            <div className="border-b border-gray-200 mb-4">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('description')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'description'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Description
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'reviews'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Reviews ({reviews.length})
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            <div className="min-h-48">
              {activeTab === 'description' ? (
                <div>
                  <p className="text-gray-700 leading-relaxed">
                    {bookData.description || 'No description available for this book.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.length === 0 ? (
                    <p className="text-gray-500">No reviews yet. Be the first to review this book!</p>
                  ) : (
                    reviews.map((review) => (
                      <div key={review.id} className="border-b border-gray-200 pb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-current' : ''}`} />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">
                            by {review.first_name} {review.last_name}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-gray-700">{review.comment}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetail;
