import React, { useState, useEffect } from 'react';
import '../../styles/EventForm.css';

// Icons
const CalendarIcon = () => (
  <svg className="ef-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3 10H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const EventForm = ({ onSubmit, onCancel, initialData, resources, loading }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_date: '',
    event_time: '12:00',
    resource_id: '',
    image_url: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      // Parse date and time from initialData
      const date = initialData.event_date ? new Date(initialData.event_date) : new Date();
      const formattedDate = date.toISOString().split('T')[0];
      const formattedTime = date.toTimeString().slice(0, 5);

      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        event_date: formattedDate,
        event_time: formattedTime,
        resource_id: initialData.resource_id || '',
        image_url: initialData.image_url || ''
      });
    }
  }, [initialData]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.event_date) {
      newErrors.event_date = 'Date is required';
    }
    
    if (!formData.event_time) {
      newErrors.event_time = 'Time is required';
    }

    // Validate future date
    if (formData.event_date) {
      const selectedDate = new Date(formData.event_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        newErrors.event_date = 'Event date must be today or in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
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

    // Combine date and time
    const dateTimeStr = `${formData.event_date}T${formData.event_time}:00`;
    const eventDate = new Date(dateTimeStr);

    // Format for API (MySQL datetime format)
    const formatToMySQLDateTime = (date) => {
      const pad = (n) => n < 10 ? '0' + n : n;
      return date.getFullYear() + '-' +
        pad(date.getMonth() + 1) + '-' +
        pad(date.getDate()) + ' ' +
        pad(date.getHours()) + ':' +
        pad(date.getMinutes()) + ':' +
        pad(date.getSeconds());
    };

    const eventPayload = {
      event_id: initialData?.event_id,
      title: formData.title,
      description: formData.description || undefined,
      event_date: formatToMySQLDateTime(eventDate),
      resource_id: formData.resource_id ? parseInt(formData.resource_id) : undefined,
      image_url: formData.image_url || undefined
    };

    onSubmit(eventPayload);
  };

  const handleCancel = () => {
    setFormData({
      title: '',
      description: '',
      event_date: '',
      event_time: '12:00',
      resource_id: '',
      image_url: ''
    });
    setErrors({});
    onCancel();
  };

  return (
    <div className="event-form-container">
      <div className="event-form-header">
        <h2>
          <CalendarIcon />
          {initialData?.event_id ? 'Edit Event' : 'Create New Event'}
        </h2>
        {initialData?.event_id && (
          <span className="edit-badge">Editing Mode</span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="event-form">
        {/* Title Field */}
        <div className={`form-group ${errors.title ? 'has-error' : ''}`}>
          <label htmlFor="title">
            Event Title <span className="required">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter event title"
            className={errors.title ? 'error' : ''}
          />
          {errors.title && <span className="error-message">{errors.title}</span>}
        </div>

        {/* Description Field */}
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter event description"
            rows="3"
          />
        </div>

        {/* Date and Time Row */}
        <div className="form-row">
          <div className={`form-group ${errors.event_date ? 'has-error' : ''}`}>
            <label htmlFor="event_date">
              Event Date <span className="required">*</span>
            </label>
            <input
              type="date"
              id="event_date"
              name="event_date"
              value={formData.event_date}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className={errors.event_date ? 'error' : ''}
            />
            {errors.event_date && <span className="error-message">{errors.event_date}</span>}
          </div>

          <div className={`form-group ${errors.event_time ? 'has-error' : ''}`}>
            <label htmlFor="event_time">
              Event Time <span className="required">*</span>
            </label>
            <input
              type="time"
              id="event_time"
              name="event_time"
              value={formData.event_time}
              onChange={handleChange}
              className={errors.event_time ? 'error' : ''}
            />
            {errors.event_time && <span className="error-message">{errors.event_time}</span>}
          </div>
        </div>

        {/* Resource Selection */}
        <div className="form-group">
          <label htmlFor="resource_id">Associated Resource</label>
          <select
            id="resource_id"
            name="resource_id"
            value={formData.resource_id}
            onChange={handleChange}
          >
            <option value="">No Resource</option>
            {resources.map(resource => (
              <option key={resource.resource_id} value={resource.resource_id}>
                {resource.name} ({resource.category})
              </option>
            ))}
          </select>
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
                {initialData?.event_id ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              initialData?.event_id ? 'Update Event' : 'Create Event'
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

export default EventForm;