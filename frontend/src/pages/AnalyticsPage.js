import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { getForm, getFormAnalytics } from '../utils/api';
import './AnalyticsPage.css';

const StatCard = ({ icon, label, value, sub }) => (
  <div className="stat-card card">
    <div className="stat-icon">{icon}</div>
    <div className="stat-value">{value ?? '—'}</div>
    <div className="stat-label">{label}</div>
    {sub && <div className="stat-sub">{sub}</div>}
  </div>
);

const AnalyticsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getForm(id), getFormAnalytics(id)])
      .then(([fRes, aRes]) => {
        setForm(fRes.data);
        setAnalytics(aRes.data);
      })
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <div className="page-loading"><div className="spinner" /><span>Loading analytics...</span></div>;

  const hasRating = form?.fields?.some(f => f.type === 'rating');
  const hasNps = form?.fields?.some(f => f.type === 'nps');

  return (
    <div className="analytics-page">
      <div className="page-header">
        <div>
          <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:4}}>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/dashboard')}>← Back</button>
            <span style={{color:'var(--text-muted)', fontSize:13}}>/ {form?.name}</span>
          </div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Insights for your form</p>
        </div>
        <Link to={`/forms/${id}/submissions`} className="btn btn-secondary">View Responses</Link>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <StatCard icon="📬" label="Total Responses" value={analytics?.totalSubmissions} />
        {hasRating && (
          <StatCard icon="⭐" label="Avg Rating" value={analytics?.avgRating ? `${analytics.avgRating}/5` : null} sub="Star rating" />
        )}
        {hasNps && (
          <StatCard icon="📊" label="Avg NPS" value={analytics?.avgNps ? `${analytics.avgNps}/10` : null} sub="NPS score" />
        )}
        <StatCard icon="📅" label="Last 30 Days" value={analytics?.timelineData?.reduce((s, d) => s + d.count, 0)} sub="submissions" />
      </div>

      {/* Timeline Chart */}
      {analytics?.timelineData?.length > 0 ? (
        <div className="card chart-card">
          <div className="card-header">
            <h3 className="chart-title">Responses Over Time (Last 30 Days)</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={analytics.timelineData} margin={{top:5, right:10, left:-20, bottom:0}}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{fontSize:11}} tickFormatter={d => {
                  const parts = d.split('-');
                  return `${parts[1]}/${parts[2]}`;
                }} />
                <YAxis tick={{fontSize:11}} allowDecimals={false} />
                <Tooltip
                  formatter={(val) => [val, 'Responses']}
                  labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', {month:'short', day:'numeric'})}
                  contentStyle={{fontSize:12, borderRadius:8, border:'1px solid #e2e8f0'}}
                />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📈</div>
            <h3>No data yet</h3>
            <p>Submit some responses to see analytics here</p>
          </div>
        </div>
      )}

      {/* Bar chart for day distribution */}
      {analytics?.timelineData?.length > 3 && (
        <div className="card chart-card" style={{marginTop:16}}>
          <div className="card-header">
            <h3 className="chart-title">Daily Response Count</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={analytics.timelineData} margin={{top:5, right:10, left:-20, bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{fontSize:10}} tickFormatter={d => {
                  const parts = d.split('-');
                  return `${parts[1]}/${parts[2]}`;
                }} />
                <YAxis tick={{fontSize:11}} allowDecimals={false} />
                <Tooltip
                  formatter={(val) => [val, 'Responses']}
                  contentStyle={{fontSize:12, borderRadius:8, border:'1px solid #e2e8f0'}}
                />
                <Bar dataKey="count" fill="#a5b4fc" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
