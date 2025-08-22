import { useState } from 'react';
import { useDispatch } from 'react-redux';
import ProductCard from './ProductCard';
import Loader from '../ui/Loader';
import { reset, getProducts } from '../../features/products/productSlice';
import { toast } from 'react-toastify';

const ProductList = ({ products, isLoading, isError, message, keyword = '', pageNumber = '', category = '' }) => {
  const dispatch = useDispatch();
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = () => {
    setIsRetrying(true);
    dispatch(reset());

    // Add a small delay before retrying to ensure the state is reset
    setTimeout(() => {
      dispatch(getProducts({ keyword, pageNumber, category }));
      setIsRetrying(false);
      toast.info('Retrying to fetch products...');
    }, 500);
  };

  if (isLoading || isRetrying) {
    return (
      <div className="row">
        {[...Array(8)].map((_, index) => (
          <div key={index} className="col-md-3 mb-4">
            <div className="product-card loading-card">
              <div className="loading-shimmer" style={{ height: '200px' }}></div>
              <div className="card-body">
                <div className="loading-shimmer" style={{ height: '20px', width: '80%', marginBottom: '10px' }}></div>
                <div className="loading-shimmer" style={{ height: '15px', width: '60%', marginBottom: '15px' }}></div>
                <div className="loading-shimmer" style={{ height: '25px', width: '40%', marginBottom: '15px' }}></div>
                <div className="loading-shimmer" style={{ height: '40px', width: '100%' }}></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <i className="fas fa-exclamation-circle"></i>
        </div>
        <h3>Oops! Something went wrong</h3>
        <p>{message}</p>
        <button 
          className="refresh-btn"
          onClick={handleRetry}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <i className="fas fa-search"></i>
        </div>
        <h3>No Products Found</h3>
        <p>Try clearing filters or search terms to see all products.</p>
        <button
          className="refresh-btn"
          onClick={handleRetry}
        >
          Refresh Products
        </button>
      </div>
    );
  }

  return (
    <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4">
      {products.map((product, index) => (
        <div 
          key={product._id} 
          className="col product-card-wrapper"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
};

export default ProductList;
