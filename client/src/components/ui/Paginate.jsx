import { Link } from 'react-router-dom';

const Paginate = ({
  pages,
  page,
  isAdmin = false,
  keyword = '',
  category = '',
}) => {
  if (pages <= 1) {
    return null;
  }

  const getPageUrl = (pageNumber) => {
    let url = isAdmin ? '/admin/products' : '/products';
    
    // Add query parameters
    const params = new URLSearchParams();
    if (pageNumber > 1) params.append('page', pageNumber);
    if (keyword) params.append('search', keyword);
    if (category) params.append('category', category);
    
    const queryString = params.toString();
    return queryString ? `${url}?${queryString}` : url;
  };

  return (
    <div className="pagination-container">
      <ul className="pagination">
        {page > 1 && (
          <li className="page-item">
            <Link 
              className="page-link" 
              to={getPageUrl(page - 1)}
              aria-label="Previous page"
            >
              <i className="fas fa-chevron-left"></i>
            </Link>
          </li>
        )}
        
        {/* First page always visible */}
        {page > 3 && (
          <li className={`page-item ${1 === page ? 'active' : ''}`}>
            <Link className="page-link" to={getPageUrl(1)}>
              1
            </Link>
          </li>
        )}
        
        {/* Ellipsis if needed */}
        {page > 3 && (
          <li className="page-item disabled">
            <span className="page-link">...</span>
          </li>
        )}

        {/* Generate page numbers with limited range */}
        {[...Array(pages).keys()].map((x) => {
          const pageNumber = x + 1;
          // Show current page and 1 before and after
          if (
            pageNumber === page ||
            pageNumber === page - 1 ||
            pageNumber === page + 1
          ) {
            return (
              <li
                key={pageNumber}
                className={`page-item ${pageNumber === page ? 'active' : ''}`}
              >
                <Link className="page-link" to={getPageUrl(pageNumber)}>
                  {pageNumber}
                </Link>
              </li>
            );
          }
          return null;
        })}
        
        {/* Ellipsis if needed */}
        {page < pages - 2 && (
          <li className="page-item disabled">
            <span className="page-link">...</span>
          </li>
        )}
        
        {/* Last page always visible */}
        {page < pages - 2 && (
          <li className={`page-item ${pages === page ? 'active' : ''}`}>
            <Link className="page-link" to={getPageUrl(pages)}>
              {pages}
            </Link>
          </li>
        )}

        {page < pages && (
          <li className="page-item">
            <Link 
              className="page-link" 
              to={getPageUrl(page + 1)}
              aria-label="Next page"
            >
              <i className="fas fa-chevron-right"></i>
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
};

export default Paginate;
