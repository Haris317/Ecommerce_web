import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getProducts } from '../features/products/productSlice';
import ProductList from '../components/products/ProductList';
import Loader from '../components/ui/Loader';
import Message from '../components/ui/Message';
import Paginate from '../components/ui/Paginate';
import './Products.css';

const ProductsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { keyword: urlKeyword } = useParams();

  const searchParams = new URLSearchParams(location.search);
  const pageNumber = searchParams.get('page') || 1;
  const category = searchParams.get('category') || '';

  const [keyword, setKeyword] = useState(urlKeyword || '');
  const [selectedCategory, setSelectedCategory] = useState(category);
  const [sortOption, setSortOption] = useState('-createdAt');
  const [debouncedFilters, setDebouncedFilters] = useState({
    keyword: urlKeyword || '',
    pageNumber,
    category,
    sort: '-createdAt'
  });

  const { products, page, pages, isLoading, isError, message } = useSelector(
    (state) => state.product
  );

  // Debounce filter changes to prevent excessive API calls
  const debounceFilters = useCallback(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters({
        keyword: urlKeyword || '',
        pageNumber,
        category: selectedCategory,
        sort: sortOption
      });
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [urlKeyword, pageNumber, selectedCategory, sortOption]);

  useEffect(() => {
    debounceFilters();
  }, [debounceFilters]);

  useEffect(() => {
    dispatch(getProducts(debouncedFilters));
  }, [dispatch, debouncedFilters]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/products?search=${keyword}`);
    } else {
      navigate('/products');
    }
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setSelectedCategory(category);
    
    const params = new URLSearchParams(location.search);
    if (category) {
      params.set('category', category);
    } else {
      params.delete('category');
    }
    
    navigate({
      pathname: '/products',
      search: params.toString(),
    });
  };

  const handleSortChange = (e) => {
    setSortOption(e.target.value);
  };

  // Handle clear filter
  const handleClearFilter = (type) => {
    if (type === 'category') {
      setSelectedCategory('');
      const params = new URLSearchParams(location.search);
      params.delete('category');
      navigate({
        pathname: '/products',
        search: params.toString(),
      });
    } else if (type === 'search') {
      setKeyword('');
      navigate('/products');
    }
  };

  return (
    <div className="container">
      <div className="products-header">
        <h1>Explore Our Products</h1>
        
        {/* Active Filter Tags */}
        {(selectedCategory || urlKeyword) && (
          <div className="filter-tags">
            {selectedCategory && (
              <div className="filter-tag" onClick={() => handleClearFilter('category')}>
                Category: {selectedCategory}
                <i className="fas fa-times-circle"></i>
              </div>
            )}
            {urlKeyword && (
              <div className="filter-tag" onClick={() => handleClearFilter('search')}>
                Search: {urlKeyword}
                <i className="fas fa-times-circle"></i>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="filter-container">
        <div className="row">
          <div className="col-md-6">
            <form onSubmit={handleSearch} className="search-box">
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search for laptops, accessories..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
              <button type="submit" className="search-button">
                <i className="fas fa-search"></i>
              </button>
            </form>
          </div>
          <div className="col-md-3">
            <select
              className="form-select filter-select"
              value={selectedCategory}
              onChange={handleCategoryChange}
            >
              <option value="">All Categories</option>
              <option value="Gaming Laptops">Gaming Laptops</option>
              <option value="Business Laptops">Business Laptops</option>
              <option value="Student Laptops">Student Laptops</option>
              <option value="Ultrabooks">Ultrabooks</option>
              <option value="Workstations">Workstations</option>
              <option value="Accessories">Accessories</option>
            </select>
          </div>
          <div className="col-md-3">
            <select
              className="form-select filter-select"
              value={sortOption}
              onChange={handleSortChange}
            >
              <option value="-createdAt">Newest</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="-ratings">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <Loader />
      ) : isError ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="fas fa-exclamation-circle"></i>
          </div>
          <h3>Oops! Something went wrong</h3>
          <p>{message}</p>
          <button className="refresh-btn" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {products.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <i className="fas fa-search"></i>
              </div>
              <h3>No Products Found</h3>
              <p>
                We couldn't find any products matching your criteria. Try adjusting your filters
                or browse our full collection.
              </p>
              <button className="refresh-btn" onClick={() => window.location.href = '/products'}>
                View All Products
              </button>
            </div>
          ) : (
            <>
              <ProductList
                products={products}
                isLoading={isLoading}
                isError={isError}
                message={message}
                keyword={urlKeyword}
                pageNumber={pageNumber}
                category={selectedCategory}
              />
              <div className="pagination-container">
                <Paginate
                  pages={pages}
                  page={page}
                  keyword={urlKeyword}
                  category={selectedCategory}
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
