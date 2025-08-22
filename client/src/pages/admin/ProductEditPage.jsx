import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  getProductDetails,
  updateProduct,
  resetProductDetails,
} from '../../features/products/productSlice';
import { FaArrowLeft, FaUpload, FaTimes } from 'react-icons/fa';
import Loader from '../../components/ui/Loader';
import Message from '../../components/ui/Message';
import { toast } from 'react-toastify';
import './ProductEdit.css';

const ProductEditPage = () => {
  const { id: productId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    brand: '',
    category: '',
    description: '',
    stock: '',
    specifications: {
      processor: '',
      ram: '',
      storage: '',
      display: '',
      graphics: '',
      operatingSystem: '',
      battery: '',
      weight: '',
      ports: '',
    },
  });
  const [productImages, setProductImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const { product, isLoading, isError, message } = useSelector(
    (state) => state.product
  );
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    // Reset product details when component unmounts
    return () => {
      dispatch(resetProductDetails());
    };
  }, [dispatch]);

  useEffect(() => {
    // If product is not loaded or different product, fetch details
    if (!product || product._id !== productId) {
      dispatch(getProductDetails(productId));
    } else {
      // Populate form with product data
      setFormData({
        name: product.name || '',
        price: product.price || '',
        brand: product.brand || '',
        category: product.category || '',
        description: product.description || '',
        stock: product.stock || '',
        specifications: product.specifications || {
          processor: '',
          ram: '',
          storage: '',
          display: '',
          graphics: '',
          operatingSystem: '',
          battery: '',
          weight: '',
          ports: '',
        },
      });
      setExistingImages(product.images || []);
    }
  }, [dispatch, productId, product]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSpecChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [name]: value,
      },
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

    setProductImages(validFiles);

    // Show preview of selected images
    if (validFiles.length > 0) {
      toast.success(`${validFiles.length} new image(s) selected`);
    }
  };

  const removeExistingImage = (imageUrl) => {
    setExistingImages(existingImages.filter((img) => img !== imageUrl));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    // Create FormData object
    const formDataObj = new FormData();

    // Add text fields to FormData
    formDataObj.append('name', formData.name);
    formDataObj.append('price', formData.price);
    formDataObj.append('brand', formData.brand);
    formDataObj.append('category', formData.category);
    formDataObj.append('description', formData.description);
    formDataObj.append('stock', formData.stock);
    formDataObj.append('specifications', JSON.stringify(formData.specifications));

    // Add existing images that weren't removed
    formDataObj.append('existingImages', JSON.stringify(existingImages));

    // Add new images if any
    for (let i = 0; i < productImages.length; i++) {
      formDataObj.append('images', productImages[i]);
    }

    try {
      setUploading(true);
      const loadingToast = toast.loading('Updating product...');

      await dispatch(updateProduct({ id: productId, productData: formDataObj })).unwrap();

      toast.update(loadingToast, {
        render: 'Product updated successfully!',
        type: 'success',
        isLoading: false,
        autoClose: 3000,
      });

      setUploading(false);
      navigate('/admin/products');
    } catch (error) {
      setUploading(false);
      toast.error(`Error updating product: ${error}`);
    }
  };

  if (!user || user.user.role !== 'admin') {
    return <Message variant="danger">Access denied. Admin only.</Message>;
  }

  return (
    <div className="container admin-product-edit">
      <Link to="/admin/products" className="back-button">
        <FaArrowLeft /> Back to Products
      </Link>

      <div className="product-edit-card">
        <div className="product-edit-header">
          <h1>Edit Product</h1>
        </div>
        <div className="product-edit-body">
          {isLoading ? (
            <div className="loader-container">
              <div className="loader-pulse"></div>
            </div>
          ) : isError ? (
            <Message variant="danger">{message}</Message>
          ) : (
            <form onSubmit={submitHandler}>
              <div className="row">
                <div className="col-md-6">
                  <h4 className="section-header">Basic Information</h4>
                  <div className="form-group">
                    <label htmlFor="name" className="form-label">
                      Product Name
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter product name"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="price" className="form-label">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      className="form-control input-animated"
                      id="price"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter price"
                      step="0.01"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="brand" className="form-label">
                      Brand
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="brand"
                      name="brand"
                      value={formData.brand}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter brand name"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="category" className="form-label">
                      Category
                    </label>
                    <select
                      className="form-control select-animated"
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Category</option>
                      <option value="Gaming Laptops">Gaming Laptops</option>
                      <option value="Business Laptops">Business Laptops</option>
                      <option value="Student Laptops">Student Laptops</option>
                      <option value="Ultrabooks">Ultrabooks</option>
                      <option value="Workstations">Workstations</option>
                      <option value="Accessories">Accessories</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="stock" className="form-label">
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      className="form-control input-animated"
                      id="stock"
                      name="stock"
                      value={formData.stock}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter available stock"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="description" className="form-label">
                      Description
                    </label>
                    <textarea
                      className="form-control textarea-animated"
                      id="description"
                      name="description"
                      rows="5"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter product description"
                    ></textarea>
                  </div>
                </div>

                <div className="col-md-6">
                  <h4 className="section-header">Technical Specifications</h4>
                  <div className="form-group">
                    <label htmlFor="processor" className="form-label">
                      Processor
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="processor"
                      name="processor"
                      value={formData.specifications.processor}
                      onChange={handleSpecChange}
                      placeholder="e.g. Intel Core i7-12700H"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="ram" className="form-label">
                      RAM
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="ram"
                      name="ram"
                      value={formData.specifications.ram}
                      onChange={handleSpecChange}
                      placeholder="e.g. 16GB DDR4 3200MHz"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="storage" className="form-label">
                      Storage
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="storage"
                      name="storage"
                      value={formData.specifications.storage}
                      onChange={handleSpecChange}
                      placeholder="e.g. 512GB NVMe SSD"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="display" className="form-label">
                      Display
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="display"
                      name="display"
                      value={formData.specifications.display}
                      onChange={handleSpecChange}
                      placeholder="e.g. 15.6 inch FHD 144Hz"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="graphics" className="form-label">
                      Graphics
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="graphics"
                      name="graphics"
                      value={formData.specifications.graphics}
                      onChange={handleSpecChange}
                      placeholder="e.g. NVIDIA RTX 3060 6GB"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="operatingSystem" className="form-label">
                      Operating System
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="operatingSystem"
                      name="operatingSystem"
                      value={formData.specifications.operatingSystem}
                      onChange={handleSpecChange}
                      placeholder="e.g. Windows 11 Home"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="battery" className="form-label">
                      Battery
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="battery"
                      name="battery"
                      value={formData.specifications.battery}
                      onChange={handleSpecChange}
                      placeholder="e.g. 80Wh, Up to 8 hours"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="weight" className="form-label">
                      Weight
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="weight"
                      name="weight"
                      value={formData.specifications.weight}
                      onChange={handleSpecChange}
                      placeholder="e.g. 2.3 kg (5.07 lbs)"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="ports" className="form-label">
                      Ports
                    </label>
                    <input
                      type="text"
                      className="form-control input-animated"
                      id="ports"
                      name="ports"
                      value={formData.specifications.ports}
                      onChange={handleSpecChange}
                      placeholder="e.g. 3x USB 3.2, 1x HDMI, 1x Ethernet"
                    />
                  </div>
                </div>
              </div>

              <h4 className="section-header mt-4">Product Images</h4>
              {existingImages.length > 0 && (
                <div className="mb-4">
                  <label className="form-label">Current Images</label>
                  <div className="image-gallery">
                    {existingImages.map((img, index) => (
                      <div key={index} className="image-item">
                        <img
                          src={`http://localhost:5000${img}`}
                          alt={`Product ${index + 1}`}
                        />
                        <button
                          type="button"
                          className="image-remove-btn"
                          onClick={() => removeExistingImage(img)}
                        >
                          <FaTimes />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="file-upload-container">
                <label htmlFor="images" className="file-upload-label">
                  <span className="file-upload-icon">
                    <FaUpload />
                  </span>
                  <span className="file-upload-text">Add New Images</span>
                  <span className="file-upload-help">
                    You can select multiple images. Supported formats: JPG, JPEG, PNG, WEBP. Max size: 5MB each.
                  </span>
                  <input
                    type="file"
                    className="file-upload-input"
                    id="images"
                    name="images"
                    onChange={handleFileChange}
                    accept="image/jpeg,image/png,image/jpg,image/webp"
                    multiple
                  />
                </label>
              </div>

              <div className="d-grid gap-2 mt-4">
                <button
                  type="submit"
                  className="submit-button"
                  disabled={uploading}
                >
                  {uploading ? 'Updating...' : 'Update Product'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductEditPage; 