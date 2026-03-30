import React, { useState, useEffect } from 'react';
import eventsService from '../../../services/eventservice';
import resourcesService from '../../../services/resourceservice';
import EventForm from './EventForm';
import EventCard from './EventCard';
import '../../styles/events.css';


const SearchIcon = () => (
  <svg className="events-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M21 21L17 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const FilterIcon = () => (
  <svg className="events-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 6H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M6 12H18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M10 18H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const Events = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, today, week, month
  const [filterResource, setFilterResource] = useState('all');
  const [sortBy, setSortBy] = useState('date'); // date, title
  const [sortOrder, setSortOrder] = useState('asc');
  
  // Stats
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    thisWeek: 0,
    thisMonth: 0
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    filterAndSortEvents();
  }, [events, searchTerm, filterStatus, filterResource, sortBy, sortOrder]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [eventsData, resourcesData] = await Promise.all([
        eventsService.getEvents(),
        resourcesService.getResources()
      ]);

      setResources(resourcesData || []);
      
      // Process events
      const processedEvents = (eventsData || []).map(event => ({
        ...event,
        event_date: event.event_date
      }));

      setEvents(processedEvents);
      calculateStats(processedEvents);
      
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (eventsList) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);

    setStats({
      total: eventsList.length,
      today: eventsList.filter(e => {
        const eventDate = new Date(e.event_date);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate.getTime() === today.getTime();
      }).length,
      thisWeek: eventsList.filter(e => {
        const eventDate = new Date(e.event_date);
        return eventDate >= today && eventDate <= nextWeek;
      }).length,
      thisMonth: eventsList.filter(e => {
        const eventDate = new Date(e.event_date);
        return eventDate >= today && eventDate <= nextMonth;
      }).length
    });
  };

  const filterAndSortEvents = () => {
    let filtered = [...events];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(event => 
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (event.description && event.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (event.location && event.location.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply status filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);

    switch(filterStatus) {
      case 'today':
        filtered = filtered.filter(event => {
          const eventDate = new Date(event.event_date);
          eventDate.setHours(0, 0, 0, 0);
          return eventDate.getTime() === today.getTime();
        });
        break;
      case 'week':
        filtered = filtered.filter(event => {
          const eventDate = new Date(event.event_date);
          return eventDate >= today && eventDate <= nextWeek;
        });
        break;
      case 'month':
        filtered = filtered.filter(event => {
          const eventDate = new Date(event.event_date);
          return eventDate >= today && eventDate <= nextMonth;
        });
        break;
      default:
        break;
    }

    // Apply resource filter
    if (filterResource !== 'all') {
      filtered = filtered.filter(event => 
        event.resource_id === parseInt(filterResource)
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

    setFilteredEvents(filtered);
  };

  const handleCreateEvent = async (eventData) => {
    setFormLoading(true);
    try {
      const response = await eventsService.createEvent(eventData);
      
      // Create complete event object
      const newEvent = {
        ...eventData,
        event_id: response.event_id || Date.now(),
        ...response
      };

      setEvents(prev => [...prev, newEvent]);
      calculateStats([...events, newEvent]);
      
      setShowForm(false);
      showNotification('Event created successfully!', 'success');
      
    } catch (error) {
      console.error('Error creating event:', error);
      showNotification('Failed to create event', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateEvent = async (eventData) => {
    setFormLoading(true);
    try {
      await eventsService.updateEvent(eventData);
      
      const updatedEvents = events.map(event => 
        event.event_id === eventData.event_id ? { ...event, ...eventData } : event
      );
      
      setEvents(updatedEvents);
      calculateStats(updatedEvents);
      
      setEditingEvent(null);
      setShowForm(false);
      showNotification('Event updated successfully!', 'success');
      
    } catch (error) {
      console.error('Error updating event:', error);
      showNotification('Failed to update event', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      await eventsService.deleteEvent(id);
      
      const filteredEvents = events.filter(event => event.event_id !== id);
      setEvents(filteredEvents);
      calculateStats(filteredEvents);
      
      showNotification('Event deleted successfully!', 'success');
      
    } catch (error) {
      console.error('Error deleting event:', error);
      showNotification('Failed to delete event', 'error');
    }
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setEditingEvent(null);
    setShowForm(false);
  };

  const showNotification = (message, type) => {
    // You can implement your own notification system or use a library
    alert(message); // Temporary - replace with proper notifications
  };

  const getResourceName = (resourceId) => {
    if (!resourceId) return null;
    const resource = resources.find(r => r.resource_id === resourceId);
    return resource ? resource.name : 'Unknown Resource';
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterResource('all');
    setSortBy('date');
    setSortOrder('asc');
  };

  if (loading) {
    return (
      <div className="events-loader">
        <div className="spinner"></div>
        <p>Loading events...</p>
      </div>
    );
  }

  return (
    <div className="events-page">
      {/* Header Section */}
      <div className="events-header">
        <h1>Events Management</h1>
        <button 
          className="btn-create"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '× Close Form' : '+ Create New Event'}
        </button>
      </div>

      {/* Stats Overview */}
      <div className="events-stats">
        <div className="stat-card">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Total Events</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.today}</span>
          <span className="stat-label">Today</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.thisWeek}</span>
          <span className="stat-label">This Week</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.thisMonth}</span>
          <span className="stat-label">This Month</span>
        </div>
      </div>

      {/* Event Form */}
      {showForm && (
        <EventForm
          onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent}
          onCancel={handleCancelForm}
          initialData={editingEvent}
          resources={resources}
          loading={formLoading}
        />
      )}

      {/* Filters Section */}
      <div className="events-filters">
        <div className="search-box">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search events by title, description, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm('')}>
              ×
            </button>
          )}
        </div>

        <div className="filter-actions">
          <div className="filter-group">
            <FilterIcon />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Events</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>

          <div className="filter-group">
            <select 
              value={filterResource}
              onChange={(e) => setFilterResource(e.target.value)}
            >
              <option value="all">All Resources</option>
              {resources.map(resource => (
                <option key={resource.resource_id} value={resource.resource_id}>
                  {resource.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="date">Sort by Date</option>
              <option value="title">Sort by Title</option>
            </select>
          </div>

          <button 
            className="btn-sort-order"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          >
            {sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
          </button>

          {(searchTerm || filterStatus !== 'all' || filterResource !== 'all') && (
            <button className="btn-clear-filters" onClick={clearFilters}>
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Info */}
      <div className="results-info">
        <p>
          Showing {filteredEvents.length} of {events.length} events
        </p>
        {filteredEvents.length === 0 && (
          <p className="no-results">No events match your filters</p>
        )}
      </div>

      {/* Events Grid */}
      <div className="events-grid">
        {filteredEvents.map((event, index) => (
          <EventCard
            key={event.event_id}
            event={event}
            onEdit={handleEditEvent}
            onDelete={handleDeleteEvent}
            resourceName={getResourceName(event.resource_id)}
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredEvents.length === 0 && !loading && (
        <div className="empty-state">
          <img 
            src="https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8bWFycmlhZ2UlMjBoYWxsfGVufDB8fDB8fHww" 
            alt="No events"
          />
          <h3>No Events Found</h3>
          <p>Get started by creating your first event!</p>
          <button className="btn-create" onClick={() => setShowForm(true)}>
            Create New Event
          </button>
        </div>
      )}
    </div>
  );
};

export default Events;