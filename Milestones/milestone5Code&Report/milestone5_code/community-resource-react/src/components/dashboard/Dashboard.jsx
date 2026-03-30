import React, { useState, useEffect } from 'react';
import eventsService from '../../services/eventservice';
import resourcesService from '../../services/resourceservice';
import ResourceStatus from './ResourceStatus';
import StatsCard, { StatsIcons } from './StatsCard';
import '../styles/dashboard.css';
import UpcomingEvents from './UpcomingEvents';

const Dashboard = () => {
  const [resources, setResources] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalResources: 0,
    upcomingEventsCount: 0,
    availableResources: 0,
    categoriesCount: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [resourcesData, eventsData] = await Promise.all([
        resourcesService.getResources(),
        eventsService.getEvents()
      ]);

      const resourcesList = resourcesData || [];
      setResources(resourcesList.slice(0, 4));

      const today = new Date();
      const upcoming = (eventsData || [])
        .filter(event => new Date(event.event_date) >= today)
        .sort((a, b) => new Date(a.event_date) - new Date(b.event_date))
        .slice(0, 4);

      setUpcomingEvents(upcoming);

      const availableResources = resourcesList.filter(r => r.availability_status).length;
      const uniqueCategories = [...new Set(resourcesList.map(r => r.category))].length;

      setStats({
        totalResources: resourcesList.length,
        upcomingEventsCount: upcoming.length,
        availableResources,
        categoriesCount: uniqueCategories
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = (e) => {
    e.target.src = 'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8bWFycmlhZ2UlMjBoYWxsfGVufDB8fDB8fHww';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="dashboard-loader">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header Section */}
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome back! Here's what's happening with your resources and events.</p>
      </div>

      {/* Stats Grid with StatsCard */}
      <div className="stats-grid">
        <StatsCard
          icon={<StatsIcons.Resources />}
          title="Total Resources"
          value={stats.totalResources}
          label="total items"
          color="purple"
          trend="up"
          trendValue="+12%"
          onClick={() => console.log('Navigate to resources')}
        />

        <StatsCard
          icon={<StatsIcons.Events />}
          title="Upcoming Events"
          value={stats.upcomingEventsCount}
          label="next 7 days"
          color="blue"
          trend="up"
          trendValue="+5"
          onClick={() => console.log('Navigate to events')}
        />

        <StatsCard
          icon={<StatsIcons.Available />}
          title="Available Resources"
          value={stats.availableResources}
          label="ready to use"
          color="green"
          trend={stats.availableResources > 0 ? "up" : "down"}
          trendValue={`${((stats.availableResources / stats.totalResources) * 100).toFixed(1)}%`}
          onClick={() => console.log('Filter available resources')}
        />

        <StatsCard
          icon={<StatsIcons.Categories />}
          title="Categories"
          value={stats.categoriesCount}
          label="resource types"
          color="orange"
          trend="up"
          trendValue="+2"
          onClick={() => console.log('View categories')}
        />
      </div>

      {/* Resource Status Component */}
      <ResourceStatus limit={5} />

      {/* Resources Section */}
      <section className="dashboard-section">
        <div className="section-header">
          <h2>Recent Resources</h2>
          <a href="/resources" className="view-all-link">View All →</a>
        </div>

        {resources.length === 0 ? (
          <div className="empty-state">
            <p>No resources found.</p>
          </div>
        ) : (
          <div className="card-grid">
            {resources.map((resource) => (
              <div key={resource.resource_id} className="data-card">
                <div className="card-image-wrapper">
                  <img
                    src={resource.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}
                    alt={resource.name}
                    onError={handleImageError}
                  />
                  <span className={`status-badge ${resource.availability_status ? 'available' : 'unavailable'}`}>
                    {resource.availability_status ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <div className="card-content">
                  <h3>{resource.name}</h3>
                  <p className="category">{resource.category}</p>
                  {resource.location && (
                    <p className="location">📍 {resource.location}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Events Section */}
     <UpcomingEvents limit={5} showViewAll={true} />
    </div>
  );
};

export default Dashboard;