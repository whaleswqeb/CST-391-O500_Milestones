import React, { useState, useEffect } from 'react';
import resourcesService from '../../../services/resourceservice';
import ResourceForm from './ResourceForm';
import ResourceCard from './ResourceCard';
import '../../styles/resources.css';

// Icons
const SearchIcon = () => (
  <svg className="resources-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M21 21L17 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const FilterIcon = () => (
  <svg className="resources-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 6H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M6 12H18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M10 18H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [filteredResources, setFilteredResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [showForm, setShowForm] = useState(false);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterAvailability, setFilterAvailability] = useState('all'); // all, available, unavailable
  const [sortBy, setSortBy] = useState('name'); // name, category, date
  const [sortOrder, setSortOrder] = useState('asc');
  
  // Categories for filter
  const [categories, setCategories] = useState([]);
  
  // Stats
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    unavailable: 0,
    categories: 0
  });

  useEffect(() => {
    loadResources();
  }, []);

  useEffect(() => {
    filterAndSortResources();
  }, [resources, searchTerm, filterCategory, filterAvailability, sortBy, sortOrder]);

  const loadResources = async () => {
    setLoading(true);
    try {
      const data = await resourcesService.getResources();
      setResources(data || []);
      
      // Extract unique categories
      const uniqueCategories = [...new Set((data || []).map(r => r.category))];
      setCategories(uniqueCategories);
      
      // Calculate stats
      const available = (data || []).filter(r => r.availability_status).length;
      const unavailable = (data || []).filter(r => !r.availability_status).length;
      
      setStats({
        total: (data || []).length,
        available,
        unavailable,
        categories: uniqueCategories.length
      });
      
    } catch (error) {
      console.error('Error loading resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortResources = () => {
    let filtered = [...resources];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(resource => 
        resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (resource.location && resource.location.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(resource => resource.category === filterCategory);
    }

    // Apply availability filter
    if (filterAvailability !== 'all') {
      const isAvailable = filterAvailability === 'available';
      filtered = filtered.filter(resource => resource.availability_status === isAvailable);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'category') {
        comparison = a.category.localeCompare(b.category);
      } else if (sortBy === 'date') {
        const dateA = a.last_updated ? new Date(a.last_updated) : new Date(0);
        const dateB = b.last_updated ? new Date(b.last_updated) : new Date(0);
        comparison = dateA - dateB;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredResources(filtered);
  };

  const handleCreateResource = async (resourceData) => {
    setFormLoading(true);
    try {
      const response = await resourcesService.createResource(resourceData);
      
      // Create complete resource object
      const newResource = {
        ...resourceData,
        resource_id: response.resource_id || Date.now(),
        ...response
      };

      const updatedResources = [newResource, ...resources];
      setResources(updatedResources);
      
      // Update stats
      setStats({
        total: updatedResources.length,
        available: updatedResources.filter(r => r.availability_status).length,
        unavailable: updatedResources.filter(r => !r.availability_status).length,
        categories: [...new Set(updatedResources.map(r => r.category))].length
      });
      
      setShowForm(false);
      showNotification('Resource created successfully!', 'success');
      
    } catch (error) {
      console.error('Error creating resource:', error);
      showNotification('Failed to create resource', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateResource = async (resourceData) => {
    setFormLoading(true);
    try {
      await resourcesService.updateResource(resourceData);
      
      const updatedResources = resources.map(resource => 
        resource.resource_id === resourceData.resource_id 
          ? { ...resource, ...resourceData }
          : resource
      );
      
      setResources(updatedResources);
      
      // Update stats
      setStats({
        total: updatedResources.length,
        available: updatedResources.filter(r => r.availability_status).length,
        unavailable: updatedResources.filter(r => !r.availability_status).length,
        categories: [...new Set(updatedResources.map(r => r.category))].length
      });
      
      setEditingResource(null);
      setShowForm(false);
      showNotification('Resource updated successfully!', 'success');
      
    } catch (error) {
      console.error('Error updating resource:', error);
      showNotification('Failed to update resource', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) {
      return;
    }

    try {
      await resourcesService.deleteResource(id);
      
      const filteredResources = resources.filter(resource => resource.resource_id !== id);
      setResources(filteredResources);
      
      // Update stats
      setStats({
        total: filteredResources.length,
        available: filteredResources.filter(r => r.availability_status).length,
        unavailable: filteredResources.filter(r => !r.availability_status).length,
        categories: [...new Set(filteredResources.map(r => r.category))].length
      });
      
      showNotification('Resource deleted successfully!', 'success');
      
    } catch (error) {
      console.error('Error deleting resource:', error);
      showNotification('Failed to delete resource', 'error');
    }
  };

  const handleEditResource = (resource) => {
    setEditingResource(resource);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setEditingResource(null);
    setShowForm(false);
  };

  const showNotification = (message, type) => {
    // You can implement your own notification system or use a library
    alert(message); // Temporary - replace with proper notifications
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterCategory('all');
    setFilterAvailability('all');
    setSortBy('name');
    setSortOrder('asc');
  };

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

  if (loading) {
    return (
      <div className="resources-loader">
        <div className="spinner"></div>
        <p>Loading resources...</p>
      </div>
    );
  }

  return (
    <div className="resources-page">
      {/* Header Section */}
      <div className="resources-header">
        <h1>Resources Management</h1>
        <button 
          className="btn-create"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '× Close Form' : '+ Add New Resource'}
        </button>
      </div>

      {/* Stats Overview */}
      <div className="resources-stats">
        <div className="stat-card">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Total Resources</span>
        </div>
        <div className="stat-card">
          <span className="stat-value" style={{ color: '#10b981' }}>{stats.available}</span>
          <span className="stat-label">Available</span>
        </div>
        <div className="stat-card">
          <span className="stat-value" style={{ color: '#ef4444' }}>{stats.unavailable}</span>
          <span className="stat-label">In Use</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.categories}</span>
          <span className="stat-label">Categories</span>
        </div>
      </div>

      {/* Resource Form */}
      {showForm && (
        <ResourceForm
          onSubmit={editingResource ? handleUpdateResource : handleCreateResource}
          onCancel={handleCancelForm}
          initialData={editingResource}
          loading={formLoading}
        />
      )}

      {/* Filters Section */}
      <div className="resources-filters">
        <div className="search-box">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search resources by name, category, or location..."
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
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <select 
              value={filterAvailability}
              onChange={(e) => setFilterAvailability(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="unavailable">In Use</option>
            </select>
          </div>

          <div className="filter-group">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="name">Sort by Name</option>
              <option value="category">Sort by Category</option>
              <option value="date">Sort by Last Updated</option>
            </select>
          </div>

          <button 
            className="btn-sort-order"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          >
            {sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
          </button>

          {(searchTerm || filterCategory !== 'all' || filterAvailability !== 'all') && (
            <button className="btn-clear-filters" onClick={clearFilters}>
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Info */}
      <div className="results-info">
        <p>
          Showing {filteredResources.length} of {resources.length} resources
        </p>
        {filteredResources.length === 0 && (
          <p className="no-results">No resources match your filters</p>
        )}
      </div>

      {/* Category Legends */}
      <div className="category-legends">
        {categories.map(category => (
          <div key={category} className="legend-item">
            <span 
              className="legend-color" 
              style={{ background: getCategoryColor(category) }}
            ></span>
            <span className="legend-label">{category}</span>
          </div>
        ))}
      </div>

      {/* Resources Grid */}
      <div className="resources-grid">
        {filteredResources.map((resource, index) => (
          <ResourceCard
            key={resource.resource_id}
            resource={resource}
            onEdit={handleEditResource}
            onDelete={handleDeleteResource}
          />
        ))}
      </div>

      {/* Empty State */}
      {filteredResources.length === 0 && !loading && (
        <div className="empty-state">
          <img 
            src="https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8cmVzb3VyY2VzfGVufDB8fDB8fHww" 
            alt="No resources"
          />
          <h3>No Resources Found</h3>
          <p>Get started by adding your first resource!</p>
          <button className="btn-create" onClick={() => setShowForm(true)}>
            Add New Resource
          </button>
        </div>
      )}
    </div>
  );
};

export default Resources;