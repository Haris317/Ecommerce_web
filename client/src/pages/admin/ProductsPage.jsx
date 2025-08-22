import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  getProducts,
  deleteProduct,
  createProduct,
  reset,
} from '../../features/products/productSlice';
import { FaEdit, FaTrash, FaPlus, FaUpload, FaTimes } from 'react-icons/fa';
import Loader from '../../components/ui/Loader';
import Message from '../../components/ui/Message';
import Paginate from '../../components/ui/Paginate';
import DeleteConfirmModal from '../../components/ui/DeleteConfirmModal';
import { toast } from 'react-toastify';
import './AdminProducts.css';

const ProductsPage = () => {
  const dispatch = useDispatch();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '0',
    brand: '',
    category: '',
    description: '',
    stock: '0',
  });
  const [productImages, setProductImages] = useState([]);
  const initialRenderRef = useRef(true);

  const { products, page, pages, isLoading, isError, isSuccess, message } =
    useSelector((state) => state.product);
  const { user } = useSelector((state) => state.auth);

  // Track if we need to refresh products
  const [refreshProducts, setRefreshProducts] = useState(false);

  const [formSubmitted, setFormSubmitted] = useState(false);
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    // Only fetch products on initial render or when refreshProducts changes
    if (initialRenderRef.current || refreshProducts) {
      if (user && user.user.role === 'admin') {
        // Reset any previous state before fetching
        dispatch(reset());
        dispatch(getProducts());
      }
      
      initialRenderRef.current = false;
    }
  }, [dispatch, user, refreshProducts]);

  useEffect(() => {
    if (isSuccess) {
      dispatch(reset());
    }

    if (isError) {
      toast.error(message);
      dispatch(reset());
    }
  }, [dispatch, isSuccess, isError, message]);

  const deleteHandler = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    
    setIsDeleting(true);
    try {
      await dispatch(deleteProduct(productToDelete._id)).unwrap();
      toast.success('Product deleted successfully');
      
      // Close modal first
      setShowDeleteModal(false);
      setProductToDelete(null);
      
      // Refresh products after a short delay
      setTimeout(() => {
        setRefreshProducts(prev => !prev);
      }, 500);
      
    } catch (error) {
      toast.error(error.message || 'Failed to delete product');
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setProductToDelete(null);
    setIsDeleting(false);
  };

  const createProductHandler = (e) => {
    e.preventDefault();
    setFormSubmitted(true);

    // Validate form data
    if (!newProduct.name || !newProduct.price || !newProduct.brand ||
        !newProduct.category || !newProduct.description || !newProduct.stock) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Check if at least one image is selected
    if (productImages.length === 0) {
      toast.error('Please upload at least one image');
      return;
    }

    // Create FormData object to handle file uploads
    const formData = new FormData();

    // Add text fields to FormData
    formData.append('name', newProduct.name);
    formData.append('price', newProduct.price);
    formData.append('brand', newProduct.brand);
    formData.append('category', newProduct.category);
    formData.append('description', newProduct.description);
    formData.append('stock', newProduct.stock);

    // Add specifications (optional)
    const specifications = {
      processor: 'Not specified',
      ram: 'Not specified',
      storage: 'Not specified',
      display: 'Not specified',
      graphics: 'Not specified',
      operatingSystem: 'Not specified',
      battery: 'Not specified',
      weight: 'Not specified',
      ports: 'Not specified',
    };

    // Add specifications to FormData as JSON string
    formData.append('specifications', JSON.stringify(specifications));

    // Add images to FormData
    for (let i = 0; i < productImages.length; i++) {
      formData.append('images', productImages[i]);
    }

    try {
      // Show loading state
      setCreatingProduct(true);
      const loadingToast = toast.loading('Creating product...');

      // Dispatch action to create product
      dispatch(createProduct(formData))
        .unwrap()
        .then(() => {
          // Update toast on success
          toast.update(loadingToast, {
            render: 'Product created successfully!',
            type: 'success',
            isLoading: false,
            autoClose: 3000,
          });

          // Reset form and close modal
          setShowCreateModal(false);
          setNewProduct({
            name: '',
            price: '0',
            brand: '',
            category: '',
            description: '',
            stock: '0',
          });
          setProductImages([]);
          setFormSubmitted(false);
          setCreatingProduct(false);
          
          // Reset the file input by clearing its value
          const fileInput = document.getElementById('images');
          if (fileInput) fileInput.value = '';

          // Refresh product list by toggling the refreshProducts state
          setRefreshProducts(prev => !prev);
        })
        .catch((error) => {
          // Update toast on error
          toast.update(loadingToast, {
            render: `Error: ${error}`,
            type: 'error',
            isLoading: false,
            autoClose: 5000,
          });
          setCreatingProduct(false);
        });
    } catch (error) {
      toast.error(`Error creating product: ${error.message}`);
      setCreatingProduct(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);

    // Validate file types and sizes
    const validFiles = files.filter(file => {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!validTypes.includes(file.type)) {
        toast.error(`File ${file.name} is not a supported image format`);
        return false;
      }

      if (file.size > maxSize) {
        toast.error(`File ${file.name} exceeds the 5MB size limit`);
        return false;
      }

      return true;
    });

    if (validFiles.length > 5) {
      toast.warning('Maximum 5 images allowed. Only the first 5 will be used.');
      setProductImages(validFiles.slice(0, 5));
    } else {
      setProductImages(validFiles);
    }

    // Show preview of selected images
    if (validFiles.length > 0) {
      toast.success(`${validFiles.length} image(s) selected`);
    }
  };

  if (!user || user.user.role !== 'admin') {
    return <Message variant="danger">Access denied. Admin only.</Message>;
  }

  return (
    <div className="container admin-products">
      <div className="products-header">
        <h1>Products</h1>
        <button
          className="add-product-btn"
          onClick={() => setShowCreateModal(true)}
        >
          <FaPlus /> Add Product
        </button>
      </div>

      {isLoading ? (
        <div className="loader-container">
          <div className="loader-pulse"></div>
        </div>
      ) : isError ? (
        <Message variant="danger">{message}</Message>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <FaUpload />
          </div>
          <h3>No Products Yet</h3>
          <p>Start by adding your first product to the store.</p>
          <button 
            className="add-product-btn" 
            onClick={() => setShowCreateModal(true)}
          >
            <FaPlus /> Add Product
          </button>
        </div>
      ) : (
        <>
          <div className="products-table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>NAME</th>
                  <th>PRICE</th>
                  <th>CATEGORY</th>
                  <th>BRAND</th>
                  <th>STOCK</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td className="product-id">{product._id}</td>
                    <td className="product-name">{product.name}</td>
                    <td className="product-price">${product.price.toFixed(2)}</td>
                    <td>{product.category}</td>
                    <td>{product.brand}</td>
                    <td className="product-stock">
                      {product.stock > 0 ? (
                        <span className="stock-available">{product.stock}</span>
                      ) : (
                        <span className="stock-empty">Out of Stock</span>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link
                          to={`/admin/product/${product._id}/edit`}
                          className="edit-btn"
                        >
                          <FaEdit />
                        </Link>
                        <button
                          className="delete-btn"
                          onClick={() => deleteHandler(product)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pagination-wrapper">
            <Paginate pages={pages} page={page} isAdmin={true} />
          </div>
        </>
      )}

      {/* Create Product Modal */}
      {showCreateModal && (
        <div className="product-modal">
          <div className="product-modal-dialog">
            <div className="product-modal-content">
              <div className="product-modal-header">
                <h5 className="product-modal-title">Create New Product</h5>
                <button
                  type="button"
                  className="product-modal-close"
                  onClick={() => {
                    setShowCreateModal(false);
                    setFormSubmitted(false);
                    setNewProduct({
                      name: '',
                      price: '0',
                      brand: '',
                      category: '',
                      description: '',
                      stock: '0',
                    });
                    setProductImages([]);
                    // Reset file input
                    const fileInput = document.getElementById('images');
                    if (fileInput) fileInput.value = '';
                  }}
                >
                  <FaTimes />
                </button>
              </div>
              <div className="product-modal-body">
                <form onSubmit={createProductHandler}>
                  <div className="form-group">
                    <label htmlFor="name" className="form-label">
                      Product Name
                    </label>
                    <input
                      type="text"
                      className={`form-control-animated ${formSubmitted && !newProduct.name ? 'is-invalid' : ''}`}
                      id="name"
                      name="name"
                      value={newProduct.name}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter product name"
                    />
                    {formSubmitted && !newProduct.name && (
                      <div className="invalid-feedback">
                        Please enter a product name
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="price" className="form-label">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      className={`form-control-animated ${formSubmitted && (!newProduct.price || Number(newProduct.price) <= 0) ? 'is-invalid' : ''}`}
                      id="price"
                      name="price"
                      value={newProduct.price}
                      onChange={handleInputChange}
                      required
                      min="0.01"
                      step="0.01"
                      placeholder="Enter price"
                    />
                    {formSubmitted && (!newProduct.price || Number(newProduct.price) <= 0) && (
                      <div className="invalid-feedback">
                        Please enter a valid price greater than zero
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="brand" className="form-label">
                      Brand
                    </label>
                    <input
                      type="text"
                      className={`form-control-animated ${formSubmitted && !newProduct.brand ? 'is-invalid' : ''}`}
                      id="brand"
                      name="brand"
                      value={newProduct.brand}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter brand name"
                    />
                    {formSubmitted && !newProduct.brand && (
                      <div className="invalid-feedback">
                        Please enter a brand name
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="category" className="form-label">
                      Category
                    </label>
                    <select
                      className={`form-control-animated select-animated ${formSubmitted && !newProduct.category ? 'is-invalid' : ''}`}
                      id="category"
                      name="category"
                      value={newProduct.category}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select a category</option>
                      <option value="Gaming Laptops">Gaming Laptops</option>
                      <option value="Business Laptops">Business Laptops</option>
                      <option value="Student Laptops">Student Laptops</option>
                      <option value="Ultrabooks">Ultrabooks</option>
                      <option value="Workstations">Workstations</option>
                      <option value="Accessories">Accessories</option>
                    </select>
                    {formSubmitted && !newProduct.category && (
                      <div className="invalid-feedback">
                        Please select a category
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="stock" className="form-label">
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      className={`form-control-animated ${formSubmitted && (newProduct.stock === '' || Number(newProduct.stock) < 0) ? 'is-invalid' : ''}`}
                      id="stock"
                      name="stock"
                      value={newProduct.stock}
                      onChange={handleInputChange}
                      required
                      min="0"
                      placeholder="Enter available stock"
                    />
                    {formSubmitted && (newProduct.stock === '' || Number(newProduct.stock) < 0) && (
                      <div className="invalid-feedback">
                        Please enter a valid stock quantity (min: 0)
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="description" className="form-label">
                      Description
                    </label>
                    <textarea
                      className={`form-control-animated textarea-animated ${formSubmitted && !newProduct.description ? 'is-invalid' : ''}`}
                      id="description"
                      name="description"
                      rows="3"
                      value={newProduct.description}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter product description"
                    ></textarea>
                    {formSubmitted && !newProduct.description && (
                      <div className="invalid-feedback">
                        Please enter a product description
                      </div>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="images" className="form-label">
                      Product Images (Required)
                    </label>
                    <div className={`file-upload ${formSubmitted && productImages.length === 0 ? 'is-invalid' : ''}`}>
                      <label htmlFor="images" className="file-upload-label">
                        <div className="file-upload-icon">
                          <FaUpload />
                        </div>
                        <div className="file-upload-text">Drag & drop files or click to browse</div>
                        <div className="file-upload-help">
                          You can select up to 5 images. Supported formats: JPG, JPEG, PNG, WEBP. Max size: 5MB each.
                        </div>
                      </label>
                      <input
                        type="file"
                        className="file-upload-input"
                        id="images"
                        name="images"
                        onChange={handleFileChange}
                        accept="image/jpeg,image/png,image/jpg,image/webp"
                        multiple
                        required
                      />
                    </div>
                    {productImages.length > 0 && (
                      <div className="mt-3 text-success">
                        {productImages.length} image{productImages.length > 1 ? 's' : ''} selected
                      </div>
                    )}
                    {formSubmitted && productImages.length === 0 && (
                      <div className="invalid-feedback d-block">
                        Please upload at least one product image
                      </div>
                    )}
                  </div>
                  <div className="product-modal-footer">
                    <button
                      type="button"
                      className="btn-cancel"
                      onClick={() => {
                        setShowCreateModal(false);
                        setFormSubmitted(false);
                      }}
                      disabled={creatingProduct}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn-submit"
                      disabled={creatingProduct}
                    >
                      {creatingProduct ? (
                        <>
                          <span className="spinner-border spinner-border-sm spinner" role="status" aria-hidden="true"></span>
                          Creating...
                        </>
                      ) : (
                        'Create Product'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This will permanently remove it from your store."
        itemName={productToDelete?.name}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default ProductsPage;
