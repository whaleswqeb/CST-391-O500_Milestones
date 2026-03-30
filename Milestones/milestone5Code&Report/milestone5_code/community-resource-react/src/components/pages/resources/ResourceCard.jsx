import React from 'react';
import '../../styles/ResourceCard.css';

// Icons
const LocationIcon = () => (
  <svg className="rc-icon-small" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 21C12 21 20 15 20 10C20 6 16 2 12 2C8 2 4 6 4 10C4 15 12 21 12 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CategoryIcon = () => (
  <svg className="rc-icon-small" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 6H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 12H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 18H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3 6H3.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3 12H3.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3 18H3.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ResourceCard = ({ resource, onEdit, onDelete }) => {
  const getCategoryColor = (category) => {
    const colors = {
      'Technology': '#4361ee',
      'Furniture': '#f72585',
      'Stationery': '#4cc9f0',
      'Equipment': '#f8961e',
      'Venue': '#7209b7',
      'Vehicle': '#43aa8b',
      'Other': '#6c757d'
    };
    return colors[category] || colors['Other'];
  };

  const handleImageError = (e) => {
    e.target.src = 'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8bWFycmlhZ2UlMjBoYWxsfGVufDB8fDB8fHww';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not updated';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="resource-card">
      {/* Status Badge */}
      <div className={`resource-status-badge ${resource.availability_status ? 'available' : 'unavailable'}`}>
        {resource.availability_status ? '● Available' : '○ In Use'}
      </div>

      {/* Image Section */}
      <div className="resource-card-image">
        <img
          src={resource.image_url || 'https://via.placeholder.com/400x200?text=No+Image'}
          alt={resource.name}
          onError={handleImageError}
        />
        <div className="resource-card-overlay"></div>
        
        {/* Category Badge */}
        <div 
          className="resource-category-badge"
          style={{ background: getCategoryColor(resource.category) }}
        >
          {resource.category}
        </div>
      </div>

      {/* Content Section */}
      <div className="resource-card-content">
        <h3 className="resource-name">{resource.name}</h3>

        <div className="resource-meta">
          <div className="resource-meta-item">
            <CategoryIcon />
            <span>{resource.category}</span>
          </div>

          {resource.location && (
            <div className="resource-meta-item">
              <LocationIcon />
              <span>{resource.location}</span>
            </div>
          )}
        </div>

        {/* Last Updated */}
        <div className="resource-last-updated">
          <small>Last updated: {formatDate(resource.last_updated)}</small>
        </div>

        {/* Action Buttons */}
        <div className="resource-actions">
          <button
            className="btn-edit"
            onClick={() => onEdit(resource)}
            aria-label="Edit resource"
          >
            <svg className="action-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 3L21 7L7 21H3V17L17 3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Edit
          </button>
          <button
            className="btn-delete"
            onClick={() => onDelete(resource.resource_id)}
            aria-label="Delete resource"
          >
            <svg className="action-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 6H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M19 6V20C19 21.1046 18.1046 22 17 22H7C5.89543 22 5 21.1046 5 20V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 4V2H16V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M10 11V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14 11V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Delete
          </button>
        </div>
      </div>

      {/* Availability Indicator */}
      <div className={`availability-indicator ${resource.availability_status ? 'available' : 'unavailable'}`}>
        <div className="indicator-pulse"></div>
      </div>
    </div>
  );
};

export default ResourceCard;