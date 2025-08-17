import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { booksAPI, categoriesAPI } from '../services/api'
import { BookOpen, Star, ShoppingCart, ArrowRight } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import { Book, Category } from '../types'

const Home: React.FC = () => {
  const { user } = useAuth()
  const { addToCart } = useCart()

  // Fetch featured books
  const { data: booksData, isLoading: booksLoading } = useQuery(
    ['featured-books'],
    () => booksAPI.getFeatured(6)
  )

  // Fetch categories
  const { data: categories, isLoading: categoriesLoading, error: categoriesError } = useQuery(
    ['categories'],
    categoriesAPI.getAll,
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 3
    }
  )

  const handleAddToCart = async (bookId: number) => {
    if (!user) {
      // Redirect to login if not authenticated
      return
    }
    await addToCart(bookId, 1)
  }

  // Extract books array from the API response structure
  // Featured books endpoint returns { success: true, data: { books: Book[] } }
  const featuredBooks: Book[] = (booksData as any)?.data?.books || []
  
  // Handle categories data - it comes directly as an array from the API
  const allCategories: Category[] = Array.isArray(categories) ? categories : []
  


  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white rounded-2xl p-8 md:p-12">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <BookOpen className="h-16 w-16 text-primary-200" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Discover Your Next
            <span className="block text-primary-200">Great Read</span>
          </h1>
          <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Explore thousands of books across all genres. From bestsellers to hidden gems, 
            find your perfect story with secure payments and fast delivery.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/books"
              className="bg-white text-primary-700 hover:bg-primary-50 font-semibold py-3 px-8 rounded-lg transition-colors duration-200 inline-flex items-center justify-center"
            >
              Browse Books
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            {!user && (
              <Link
                to="/register"
                className="border-2 border-white text-white hover:bg-white hover:text-primary-700 font-semibold py-3 px-8 rounded-lg transition-colors duration-200"
              >
                Join Now
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Featured Books</h2>
          <Link
            to="/books"
            className="text-primary-600 hover:text-primary-700 font-medium flex items-center"
          >
            View All
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>

        {booksLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-64 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        ) : featuredBooks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredBooks.map((book: Book) => (
              <div key={book.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
                <div className="aspect-[3/4] bg-gray-200 overflow-hidden">
                  {book.cover_image_url ? (
                    <img
                      src={book.cover_image_url}
                      alt={book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <BookOpen className="h-16 w-16 text-gray-400" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-2">
                    {book.title}
                  </h3>
                  <p className="text-gray-600 mb-2">by {book.author}</p>
                                     <div className="flex items-center justify-between mb-3">
                     <span className="text-2xl font-bold text-primary-600">
                       ${typeof book.price === 'number' ? book.price.toFixed(2) : '0.00'}
                     </span>
                     <div className="flex items-center text-yellow-400">
                       <Star className="h-4 w-4 fill-current" />
                       <span className="text-sm text-gray-600 ml-1">4.5</span>
                     </div>
                   </div>
                  <button
                    onClick={() => handleAddToCart(book.id)}
                    disabled={book.stock_quantity === 0}
                    className={`w-full flex items-center justify-center py-2 px-4 rounded-lg font-medium transition-colors duration-200 ${
                      book.stock_quantity === 0
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-primary-600 hover:bg-primary-700 text-white'
                    }`}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {book.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">No featured books available at the moment.</p>
          </div>
        )}
      </section>

      {/* Categories */}
      <section>
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Browse by Category</h2>
        
        {categoriesLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-32 bg-gray-200 rounded-lg mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : categoriesError ? (
          <div className="text-center py-8">
            <p className="text-red-500">Error loading categories: {(categoriesError as any)?.message || 'Unknown error'}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Retry
            </button>
          </div>
        ) : allCategories.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {allCategories.map((category: Category) => (
              <Link
                key={category.id}
                to={`/books?category_id=${category.id}`}
                className="group text-center"
              >
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-3 group-hover:shadow-md transition-shadow duration-200">
                  <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-200 transition-colors duration-200">
                    <BookOpen className="h-8 w-8 text-primary-600" />
                  </div>
                  <h3 className="font-medium text-gray-900 group-hover:text-primary-600 transition-colors duration-200">
                    {category.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">No categories available at the moment.</p>
          </div>
        )}
      </section>

      {/* Features */}
      <section className="bg-white rounded-2xl p-8 border border-gray-200">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Why Choose BookStore?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Wide Selection</h3>
            <p className="text-gray-600">
              Thousands of books across all genres, from classics to contemporary bestsellers.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Secure Shopping</h3>
            <p className="text-gray-600">
              Safe and secure payment processing with multiple payment options available.
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Fast Delivery</h3>
            <p className="text-gray-600">
              Quick and reliable shipping to get your books to you as soon as possible.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
