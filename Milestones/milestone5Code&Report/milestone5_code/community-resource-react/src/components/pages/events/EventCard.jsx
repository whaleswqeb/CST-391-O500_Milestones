import React from 'react';
import '../../styles/EventCard.css';

// Icons
const CalendarIcon = () => (
  <svg className="ec-icon-small" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3 10H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const LocationIcon = () => (
  <svg className="ec-icon-small" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 21C12 21 20 15 20 10C20 6 16 2 12 2C8 2 4 6 4 10C4 15 12 21 12 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const EventCard = ({ event, onEdit, onDelete, resourceName }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEventStatus = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = date - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'today';
    if (diffDays <= 3) return 'soon';
    if (diffDays <= 7) return 'this-week';
    return 'upcoming';
  };

  const handleImageError = (e) => {
    e.target.src = 'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8bWFycmlhZ2UlMjBoYWxsfGVufDB8fDB8fHww';
  };

  const status = getEventStatus(event.event_date);

  return (
    <div className={`event-card ${status}`}>
      {/* Status Badge */}
      <div className="event-status-badge">
        {status === 'today' && '🔴 Today'}
        {status === 'soon' && '🟡 Soon'}
        {status === 'this-week' && '🟢 This Week'}
      </div>

      {/* Image Section */}
      <div className="event-card-image">
        <img
          src={event.image_url || 'https://via.placeholder.com/400x200?text=No+Image'}
          alt={event.title}
          onError={handleImageError}
        />
        <div className="event-card-overlay"></div>
        
        {/* Date Badge */}
        <div className="event-date-badge-large">
          <span className="event-date-day">
            {new Date(event.event_date).getDate()}
          </span>
          <span className="event-date-month">
            {new Date(event.event_date).toLocaleString('default', { month: 'short' })}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="event-card-content">
        <h3 className="event-title">{event.title}</h3>

        <div className="event-meta">
          <div className="event-meta-item">
            <CalendarIcon />
            <span>
              {formatDate(event.event_date)} at {formatTime(event.event_date)}
            </span>
          </div>

          {event.location && (
            <div className="event-meta-item">
              <LocationIcon />
              <span>{event.location}</span>
            </div>
          )}
        </div>

        {event.description && (
          <p className="event-description">
            {event.description.length > 100
              ? `${event.description.substring(0, 100)}...`
              : event.description}
          </p>
        )}

        {/* Resource Info */}
        {resourceName && (
          <div className="event-resource-info">
            <span className="resource-label">Associated Resource:</span>
            <span className="resource-name">{resourceName}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="event-actions">
          <button
            className="btn-edit"
            onClick={() => onEdit(event)}
            aria-label="Edit event"
          >
            <svg className="action-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 3L21 7L7 21H3V17L17 3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Edit
          </button>
          <button
            className="btn-delete"
            onClick={() => onDelete(event.event_id)}
            aria-label="Delete event"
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

      {/* Time Indicator */}
      <div className={`event-time-indicator ${status}`}></div>
    </div>
  );
};

export default EventCard;