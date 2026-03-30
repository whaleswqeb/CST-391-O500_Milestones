import React, { useState, useEffect } from 'react';
import '../../styles/ResourceForm.css';

// Icons
const ResourceIcon = () => (
  <svg className="rf-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 7H4C2.89543 7 2 7.89543 2 9V19C2 20.1046 2.89543 21 4 21H20C21.1046 21 22 20.1046 22 19V9C22 7.89543 21.1046 7 20 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 21V5C16 3.89543 15.1046 3 14 3H10C8.89543 3 8 3.89543 8 5V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ResourceForm = ({ onSubmit, onCancel, initialData, loading }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    location: '',
    availability_status: true,
    last_updated: '',
    image_url: ''
  });
  const [errors, setErrors] = useState({});

  // Categories for dropdown
  const categories = [
    'Technology',
    'Furniture',
    'Stationery',
    'Equipment',
    'Venue',
    'Vehicle',
    'Other'
  ];

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        category: initialData.category || '',
        location: initialData.location || '',
        availability_status: initialData.availability_status ?? true,
        last_updated: initialData.last_updated ? new Date(initialData.last_updated).toISOString().split('T')[0] : '',
        image_url: initialData.image_url || ''
      });
    }
  }, [initialData]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Resource name is required';
    }
    
    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const resourcePayload = {
      resource_id: initialData?.resource_id,
      name: formData.name,
      category: formData.category,
      location: formData.location || undefined,
      availability_status: formData.availability_status,
      last_updated: formData.last_updated ? new Date(formData.last_updated).toISOString() : new Date().toISOString(),
      image_url: formData.image_url || undefined
    };

    onSubmit(resourcePayload);
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      category: '',
      location: '',
      availability_status: true,
      last_updated: '',
      image_url: ''
    });
    setErrors({});
    onCancel();
  };

  return (
    <div className="resource-form-container">
      <div className="resource-form-header">
        <h2>
          <ResourceIcon />
          {initialData?.resource_id ? 'Edit Resource' : 'Add New Resource'}
        </h2>
        {initialData?.resource_id && (
          <span className="edit-badge">Editing Mode</span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="resource-form">
        {/* Name Field */}
        <div className={`form-group ${errors.name ? 'has-error' : ''}`}>
          <label htmlFor="name">
            Resource Name <span className="required">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter resource name"
            className={errors.name ? 'error' : ''}
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

        {/* Category Field */}
        <div className={`form-group ${errors.category ? 'has-error' : ''}`}>
          <label htmlFor="category">
            Category <span className="required">*</span>
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={errors.category ? 'error' : ''}
          >
            <option value="">Select a category</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.category && <span className="error-message">{errors.category}</span>}
        </div>

        {/* Location Field */}
        <div className="form-group">
          <label htmlFor="location">Location</label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Enter location (optional)"
          />
        </div>

        {/* Availability Status */}
        <div className="form-group checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="availability_status"
              checked={formData.availability_status}
              onChange={handleChange}
            />
            <span className="checkbox-custom"></span>
            Available for use
          </label>
          <small className="checkbox-hint">
            {formData.availability_status 
              ? 'Resource is available for booking' 
              : 'Resource is currently unavailable'}
          </small>
        </div>

        {/* Last Updated Date */}
        <div className="form-group">
          <label htmlFor="last_updated">Last Updated</label>
          <input
            type="date"
            id="last_updated"
            name="last_updated"
            value={formData.last_updated}
            onChange={handleChange}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>

        {/* Image URL Field */}
        <div className="form-group">
          <label htmlFor="image_url">Image URL</label>
          <input
            type="url"
            id="image_url"
            name="image_url"
            value={formData.image_url}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
          />
          {formData.image_url && (
            <div className="image-preview">
              <img src={formData.image_url} alt="Preview" />
            </div>
          )}
        </div>

        {/* Form Actions */}
        <div className="form-actions">
          <button
            type="button"
            onClick={handleCancel}
            className="btn-cancel"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-small"></span>
                {initialData?.resource_id ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              initialData?.resource_id ? 'Update Resource' : 'Create Resource'
            )}
          </button>
        </div>

        {/* Validation Summary */}
        {Object.keys(errors).length > 0 && (
          <div className="validation-summary">
            <p>Please fix the following errors:</p>
            <ul>
              {Object.values(errors).map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </div>
  );
};

export default ResourceForm;