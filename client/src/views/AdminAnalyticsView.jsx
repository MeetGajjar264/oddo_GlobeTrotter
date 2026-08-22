import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Users, 
  Compass, 
  DollarSign, 
  MapPin, 
  Sparkles, 
  Eye, 
  Copy, 
  ShieldCheck,
  TrendingUp,
  Activity
} from 'lucide-react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminAnalyticsView({ onSelectTrip }) {
  const { user, isAdmin } = useAuth();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await api.getAnalytics();
      setAnalyticsData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analyticsData) {
    return (
      <div className="container" style={{ padding: '60px 1.5rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading GlobeTrotter Analytics Engine...</p>
      </div>
    );
  }

  const {
    summary = {},
    statusDistribution = [],
    topCities = [],
    topActivities = [],
    expensesByCategory = [],
    recentUsers = [],
    recentTrips = []
  } = analyticsData;

  // Chart 1: Trips by Status
  const statusLabels = statusDistribution.map(s => s.status.toUpperCase());
  const statusCounts = statusDistribution.map(s => s.count);
  const statusChartData = {
    labels: statusLabels.length > 0 ? statusLabels : ['UPCOMING', 'ONGOING', 'COMPLETED'],
    datasets: [
      {
        data: statusCounts.length > 0 ? statusCounts : [4, 2, 6],
        backgroundColor: ['#f97316', '#10b981', '#64748b'],
        borderWidth: 2,
        borderColor: '#ffffff',
      }
    ]
  };

  // Chart 2: Top Visited Cities
  const cityNames = topCities.map(c => c.name);
  const cityVisits = topCities.map(c => c.visit_count);
  const cityChartData = {
    labels: cityNames.length > 0 ? cityNames : ['Paris', 'Tokyo', 'Rome', 'Bali'],
    datasets: [
      {
        label: 'Trip Stops Count',
        data: cityVisits.length > 0 ? cityVisits : [12, 10, 8, 7],
        backgroundColor: '#0284c7',
        borderRadius: 8,
      }
    ]
  };

  return (
    <div className="container" style={{ padding: '30px 1.5rem 80px 1.5rem' }}>
      
      {/* Admin Header (Matching Wireframe Screen 12) */}
      <div className="flex-between" style={{ marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-info" style={{ background: 'var(--secondary-light)', color: 'var(--secondary)' }}>
              Screen 12/13: Admin & Analytics Suite
            </span>
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '4px' }}>
            Platform Usage & Travel Trends
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            Real-time platform adoption, popular cities, user behavior, and multi-city travel metrics
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ background: '#ecfdf5', border: '1px solid #10b981', borderRadius: '10px', padding: '6px 14px', fontSize: '0.8rem', color: '#065f46', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Activity size={14} /> Live SQLite Relational Engine
          </div>
        </div>
      </div>

      {/* 4 Platform KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
        marginBottom: '32px'
      }}>
        
        {/* Total Users */}
        <div className="card-static" style={{ padding: '20px', background: 'white', borderLeft: '4px solid var(--secondary)' }}>
          <div className="flex-between">
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Registered Travelers
            </span>
            <Users size={18} style={{ color: 'var(--secondary)' }} />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '8px' }}>
            {summary.totalUsers}
          </div>
          <div style={{ fontSize: '0.785rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Active platform accounts
          </div>
        </div>

        {/* Total Trips */}
        <div className="card-static" style={{ padding: '20px', background: 'white', borderLeft: '4px solid var(--primary)' }}>
          <div className="flex-between">
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Trips Created
            </span>
            <Compass size={18} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '8px' }}>
            {summary.totalTrips}
          </div>
          <div style={{ fontSize: '0.785rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {summary.publicTrips} shared publicly to community
          </div>
        </div>

        {/* Cumulative Budget Planned */}
        <div className="card-static" style={{ padding: '20px', background: 'white', borderLeft: '4px solid var(--accent)' }}>
          <div className="flex-between">
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Budget Planned
            </span>
            <DollarSign size={18} style={{ color: 'var(--accent)' }} />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '8px', color: 'var(--accent-hover)' }}>
            ${summary.cumulativeBudget?.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.785rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Avg ${Math.round(summary.avgBudget)} per itinerary
          </div>
        </div>

        {/* Community Engagement */}
        <div className="card-static" style={{ padding: '20px', background: 'white', borderLeft: '4px solid #8b5cf6' }}>
          <div className="flex-between">
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Engagement & Copies
            </span>
            <Copy size={18} style={{ color: '#8b5cf6' }} />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '8px' }}>
            {summary.totalTripCopies}
          </div>
          <div style={{ fontSize: '0.785rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {summary.totalTripViews} public itinerary views
          </div>
        </div>

      </div>

      {/* Charts Row (Matching Wireframe Screen 12: Visual charts) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '36px' }}>
        
        {/* Status Distribution */}
        <div className="card-static" style={{ padding: '24px', background: 'white', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', textAlign: 'center' }}>
            Trip Status Distribution
          </h3>
          <div style={{ height: '240px', position: 'relative' }}>
            <Doughnut
              data={statusChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom' }
                },
                cutout: '65%'
              }}
            />
          </div>
        </div>

        {/* Top Visited Destinations */}
        <div className="card-static" style={{ padding: '24px', background: 'white', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px', textAlign: 'center' }}>
            Top Visited Destination Hubs
          </h3>
          <div style={{ height: '240px', position: 'relative' }}>
            <Bar
              data={cityChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
              }}
            />
          </div>
        </div>

      </div>

      {/* Leaderboard Tables (Matching Wireframe Screen 12: Top cities & activities, User management) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '36px' }}>
        
        {/* Top Scheduled Activities Leaderboard */}
        <div className="card-static" style={{ padding: '24px', background: 'white' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={16} style={{ color: 'var(--primary)' }} /> Top Scheduled Activities
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {topActivities.map((act, idx) => (
              <div key={idx} className="flex-between" style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.85rem' }}>#{idx + 1}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{act.custom_title}</div>
                    <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>{act.category} • ~${Math.round(act.avg_cost)}</div>
                  </div>
                </div>
                <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
                  {act.booking_count} times scheduled
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Registered Users Directory (User Management) */}
        <div className="card-static" style={{ padding: '24px', background: 'white' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Users size={16} style={{ color: 'var(--secondary)' }} /> User Directory
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '300px', overflowY: 'auto' }}>
            {recentUsers.map(usr => (
              <div key={usr.id} className="flex-between" style={{ padding: '10px 12px', background: '#f8fafc', borderRadius: '10px' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>
                    {usr.first_name} {usr.last_name}
                  </div>
                  <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
                    {usr.email} • {[usr.city, usr.country].filter(Boolean).join(', ') || 'Global'}
                  </div>
                </div>
                <span className={`badge ${usr.role === 'admin' ? 'badge-info' : 'badge-primary'}`}>
                  {usr.role}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
