import React, { useState, useEffect } from 'react';
import eventsService from '../../services/eventservice';
import '../styles/upcomingevents.css';

// Icons
const CalendarIcon = () => (
  <svg className="ue-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3 10H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const LocationIcon = () => (
  <svg className="ue-icon-small" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 21C12 21 20 15 20 10C20 6 16 2 12 2C8 2 4 6 4 10C4 15 12 21 12 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const TimeIcon = () => (
  <svg className="ue-icon-small" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const UpcomingEvents = ({ limit = 5, showViewAll = true }) => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('all'); // all, today, week, month
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date'); // date, title
  const [sortOrder, setSortOrder] = useState('asc');
  const [stats, setStats] = useState({
    today: 0,
    thisWeek: 0,
    thisMonth: 0,
    total: 0
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    filterAndSortEvents();
  }, [events, timeFilter, searchTerm, sortBy, sortOrder]);

  const fetchEvents = async () => {
    try {
      const data = await eventsService.getEvents();
      const today = new Date();
      
      // Filter upcoming events
      const upcoming = (data || [])
        .filter(event => new Date(event.event_date) >= today)
        .sort((a, b) => new Date(a.event_date) - new Date(b.event_date));

      setEvents(upcoming);

      // Calculate stats
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);
      
      const nextMonth = new Date(today);
      nextMonth.setMonth(today.getMonth() + 1);

      setStats({
        today: upcoming.filter(e => new Date(e.event_date).toDateString() === today.toDateString()).length,
        thisWeek: upcoming.filter(e => new Date(e.event_date) <= nextWeek).length,
        thisMonth: upcoming.filter(e => new Date(e.event_date) <= nextMonth).length,
        total: upcoming.length
      });

    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortEvents = () => {
    let filtered = [...events];

    // Apply time filter
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);

    switch(timeFilter) {
      case 'today':
        filtered = filtered.filter(e => 
          new Date(e.event_date).toDateString() === today.toDateString()
        );
        break;
      case 'week':
        filtered = filtered.filter(e => new Date(e.event_date) <= nextWeek);
        break;
      case 'month':
        filtered = filtered.filter(e => new Date(e.event_date) <= nextMonth);
        break;
      default:
        break;
    }

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(e => 
        e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (e.description && e.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (e.location && e.location.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      if (sortBy === 'date') {
        const dateA = new Date(a.event_date);
        const dateB = new Date(b.event_date);
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      } else {
        const titleA = a.title.toLowerCase();
        const titleB = b.title.toLowerCase();
        if (sortOrder === 'asc') {
          return titleA < titleB ? -1 : titleA > titleB ? 1 : 0;
        } else {
          return titleA > titleB ? -1 : titleA < titleB ? 1 : 0;
        }
      }
    });

    // Apply limit
    filtered = filtered.slice(0, limit);
    setFilteredEvents(filtered);
  };

  const formatEventDate = (dateString) => {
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
        day: 'numeric'
      });
    }
  };

  const getEventStatus = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = date - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'today';
    if (diffDays <= 3) return 'soon';
    return 'upcoming';
  };

  if (loading) {
    return (
      <div className="ue-loader">
        <div className="ue-spinner"></div>
        <p>Loading events...</p>
      </div>
    );
  }

  return (
    <div className="upcoming-events">
      {/* Header with Stats */}
      <div className="ue-header">
        <div className="ue-title-section">
          <h3>
            <CalendarIcon />
            Upcoming Events
          </h3>
          <span className="ue-count">{stats.total} events</span>
        </div>

        {/* Quick Stats */}
        <div className="ue-quick-stats">
          <div className="ue-stat-item">
            <span className="ue-stat-value">{stats.today}</span>
            <span className="ue-stat-label">Today</span>
          </div>
          <div className="ue-stat-item">
            <span className="ue-stat-value">{stats.thisWeek}</span>
            <span className="ue-stat-label">This Week</span>
          </div>
          <div className="ue-stat-item">
            <span className="ue-stat-value">{stats.thisMonth}</span>
            <span className="ue-stat-label">This Month</span>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="ue-filter-bar">
        <div className="ue-search">
          <input
            type="text"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="ue-search-input"
          />
          <span className="ue-search-icon">🔍</span>
        </div>

        <div className="ue-filter-actions">
          <select 
            className="ue-filter-select"
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>

          <select 
            className="ue-filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date">Sort by Date</option>
            <option value="title">Sort by Title</option>
          </select>

          <button 
            className="ue-sort-order"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Events List */}
      <div className="ue-list">
        {filteredEvents.length === 0 ? (
          <div className="ue-empty">
            <p>No upcoming events found</p>
            <small>Try adjusting your filters</small>
          </div>
        ) : (
          filteredEvents.map((event, index) => (
            <div 
              key={event.event_id} 
              className={`ue-event-item ${getEventStatus(event.event_date)}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Date Badge */}
              <div className="ue-date-badge">
                <span className="ue-date-day">
                  {new Date(event.event_date).getDate()}
                </span>
                <span className="ue-date-month">
                  {new Date(event.event_date).toLocaleString('default', { month: 'short' })}
                </span>
              </div>

              {/* Event Details */}
              <div className="ue-event-details">
                <h4 className="ue-event-title">{event.title}</h4>
                
                <div className="ue-event-meta">
                  {event.location && (
                    <span className="ue-meta-item">
                      <LocationIcon />
                      {event.location}
                    </span>
                  )}
                  
                  <span className="ue-meta-item">
                    <TimeIcon />
                    {formatEventDate(event.event_date)}
                  </span>

                  {event.resource_id && (
                    <span className="ue-resource-badge">
                      📦 Has Resource
                    </span>
                  )}
                </div>

                {event.description && (
                  <p className="ue-event-description">
                    {event.description.length > 60 
                      ? `${event.description.substring(0, 60)}...` 
                      : event.description}
                  </p>
                )}
              </div>

              {/* Action Button */}
              <button className="ue-view-btn">
                View →
              </button>

              {/* Time Indicator */}
              <div className={`ue-time-indicator ${getEventStatus(event.event_date)}`}>
                {getEventStatus(event.event_date) === 'today' && '🔴 Today'}
                {getEventStatus(event.event_date) === 'soon' && '🟡 Soon'}
              </div>
            </div>
          ))
        )}
      </div>

      {/* View All Link */}
      {showViewAll && events.length > limit && (
        <div className="ue-footer">
          <a href="/events" className="ue-view-all">
            View All {events.length} Events →
          </a>
        </div>
      )}

      {/* Timeline Visualization */}
      {filteredEvents.length > 0 && (
        <div className="ue-timeline">
          {filteredEvents.map((event, index) => (
            <div key={event.event_id} className="ue-timeline-dot">
              <div className="ue-timeline-line"></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UpcomingEvents;