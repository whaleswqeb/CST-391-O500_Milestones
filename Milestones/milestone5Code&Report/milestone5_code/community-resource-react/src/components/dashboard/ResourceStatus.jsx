import React, { useState, useEffect } from 'react';
import resourcesService from '../../services/resourceservice';
import '../styles/ResourceStatus.css';
const AvailableIcon = () => <span className="status-icon available-icon">✅</span>;
const UnavailableIcon = () => <span className="status-icon unavailable-icon">⛔</span>;
const MaintenanceIcon = () => <span className="status-icon maintenance-icon">🔧</span>;

const ResourceStatus = ({ limit = 5 }) => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    unavailable: 0,
    availabilityRate: 0
  });

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const data = await resourcesService.getResources();
      setResources(data || []);
      
      // Extract unique categories
      const uniqueCategories = [...new Set((data || []).map(r => r.category))];
      setCategories(uniqueCategories);
      
      // Calculate stats
      const available = (data || []).filter(r => r.availability_status).length;
      const unavailable = (data || []).filter(r => !r.availability_status).length;
      const total = (data || []).length;
      
      setStats({
        total,
        available,
        unavailable,
        availabilityRate: total > 0 ? ((available / total) * 100).toFixed(1) : 0
      });
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredResources = () => {
    let filtered = [...resources];
    
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(r => r.category === categoryFilter);
    }
    
    return filtered.slice(0, limit);
  };

  const getStatusIcon = (status) => {
    return status ? <AvailableIcon /> : <UnavailableIcon />;
  };

  const getStatusText = (status) => {
    return status ? 'Available' : 'In Use';
  };

  const getStatusClass = (status) => {
    return status ? 'available' : 'unavailable';
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Technology': '#4361ee',
      'Furniture': '#f72585',
      'Stationery': '#4cc9f0',
      'Equipment': '#f8961e',
      'Venue': '#7209b7',
      'Vehicle': '#43aa8b',
      'Other': '#6c757d',
      'default': '#6c757d'
    };
    return colors[category] || colors.default;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not updated';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="resource-status-loader">
        <div className="mini-spinner"></div>
        <p>Loading resources...</p>
      </div>
    );
  }

  return (
    <div className="resource-status">
      {/* Header with Stats */}
      <div className="resource-status-header">
        <h3>Resource Availability</h3>
        <div className="availability-stats">
          <div className="stat-item">
            <span className="stat-dot available-dot"></span>
            <span className="stat-label">Available</span>
            <span className="stat-number">{stats.available}</span>
          </div>
          <div className="stat-item">
            <span className="stat-dot unavailable-dot"></span>
            <span className="stat-label">In Use</span>
            <span className="stat-number">{stats.unavailable}</span>
          </div>
          <div className="stat-item">
            <span className="stat-percentage">{stats.availabilityRate}%</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="availability-progress">
        <div 
          className="available-progress" 
          style={{ width: `${stats.availabilityRate}%` }}
        >
          <span className="progress-tooltip">{stats.availabilityRate}% Available</span>
        </div>
      </div>

      {/* Category Filter */}
      <div className="category-filter">
        <button 
          className={`filter-chip ${categoryFilter === 'all' ? 'active' : ''}`}
          onClick={() => setCategoryFilter('all')}
        >
          All Categories
        </button>
        {categories.map(category => (
          <button
            key={category}
            className={`filter-chip ${categoryFilter === category ? 'active' : ''}`}
            onClick={() => setCategoryFilter(category)}
            style={categoryFilter === category ? { 
              background: getCategoryColor(category),
              borderColor: getCategoryColor(category),
              color: 'white'
            } : {
              borderColor: getCategoryColor(category),
              color: getCategoryColor(category)
            }}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Resource List */}
      <div className="resource-list">
        {getFilteredResources().length === 0 ? (
          <div className="empty-resources">
            <p>No resources found in this category</p>
          </div>
        ) : (
          getFilteredResources().map((resource, index) => (
            <div 
              key={resource.resource_id} 
              className="resource-item"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="resource-info">
                <div 
                  className="resource-icon" 
                  style={{ background: getCategoryColor(resource.category) }}
                >
                  {resource.name.charAt(0).toUpperCase()}
                </div>
                <div className="resource-details">
                  <h4 className="resource-name">{resource.name}</h4>
                  <div className="resource-meta">
                    <span 
                      className="resource-category" 
                      style={{ background: getCategoryColor(resource.category) }}
                    >
                      {resource.category}
                    </span>
                    {resource.location && (
                      <span className="resource-location">
                        <span className="location-icon">📍</span>
                        {resource.location.length > 15 
                          ? `${resource.location.substring(0, 15)}...` 
                          : resource.location}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="resource-status-indicator">
                <div className={`status-badge-mini ${getStatusClass(resource.availability_status)}`}>
                  {getStatusIcon(resource.availability_status)}
                  <span>{getStatusText(resource.availability_status)}</span>
                </div>
                {resource.last_updated && (
                  <span className="last-updated" title={new Date(resource.last_updated).toLocaleString()}>
                    {formatDate(resource.last_updated)}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* View All Link */}
      <div className="resource-footer">
        <a href="/resources" className="view-all-resources">
          View All Resources →
        </a>
      </div>

      {/* Legend */}
      <div className="status-legend">
        <div className="legend-item">
          <div className="legend-color available-legend"></div>
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="legend-color unavailable-legend"></div>
          <span>In Use</span>
        </div>
        <div className="legend-item">
          <div className="legend-color maintenance-legend"></div>
          <span>Under Maintenance</span>
        </div>
      </div>
    </div>
  );
};

export default ResourceStatus;