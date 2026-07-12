import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Package, 
  Tag, 
  Users, 
  DollarSign, 
  AlertTriangle, 
  TrendingUp, 
  ShoppingBag,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, salesRes] = await Promise.all([
          api.get('/api/dashboard'),
          api.get('/api/reports/sales?period=daily')
        ]);
        setStats(statsRes.data);
        // Display last 7 daily data points for trend chart
        setChartData(salesRes.data.slice(-7));
      } catch (error) {
        console.error("Dashboard loading error:", error);
        addToast("Could not load dashboard metrics.", "danger");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [addToast]);

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  // Currency Formatter
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  return (
    <div className="page-container">
      {/* Threshold Alert Notification Panel */}
      {stats?.low_stock_count > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          backgroundColor: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid var(--warning)',
          borderRadius: 'var(--radius-md)',
          padding: '16px 24px',
          marginBottom: '28px',
          color: 'var(--warning)',
          fontWeight: 500
        }}>
          <AlertTriangle size={24} />
          <span>Warning: {stats.low_stock_count} products are running low in stock. Please restock immediately!</span>
          <Link 
            to="/products?low_stock=true" 
            style={{ marginLeft: 'auto', color: 'var(--warning)', textDecoration: 'underline', fontSize: '14px' }}
          >
            Review Stock
          </Link>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="card-grid">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Products</span>
            <span className="stat-value">{stats?.total_products}</span>
          </div>
          <div className="stat-icon-wrapper icon-blue">
            <Package size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Categories</span>
            <span className="stat-value">{stats?.total_categories}</span>
          </div>
          <div className="stat-icon-wrapper icon-orange">
            <Tag size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Suppliers</span>
            <span className="stat-value">{stats?.total_suppliers}</span>
          </div>
          <div className="stat-icon-wrapper icon-red">
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Stock Value (Assets)</span>
            <span className="stat-value">{formatCurrency(stats?.total_inventory_value)}</span>
          </div>
          <div className="stat-icon-wrapper icon-green">
            <DollarSign size={24} />
          </div>
        </div>
      </div>

      {/* Visual Chart Panel */}
      <div className="dashboard-panel mb-6">
        <div className="panel-header">
          <span className="panel-title">Sales Revenue Trend (USD)</span>
          <Link 
            to="/reports" 
            style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--accent)', textDecoration: 'none' }}
          >
            <span>Detailed Reports</span>
            <ArrowRight size={14} />
          </Link>
        </div>
        
        <div style={{ width: '100%', height: 280 }}>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.04)" />
                <XAxis dataKey="label" stroke="var(--text-secondary)" fontSize={11} />
                <YAxis stroke="var(--text-secondary)" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="total_revenue" 
                  name="Revenue (₹)" 
                  stroke="var(--accent)" 
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontSize: '14px' }}>
              No sales logged in the past week.
            </div>
          )}
        </div>
      </div>

      {/* Main Stats/Activity Split Layout */}
      <div className="dashboard-row">
        {/* Left Side: Recent Activity lists */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <span className="panel-title">Recent Activity Logs</span>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Sales Table */}
            <div>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                <TrendingUp size={16} style={{ color: 'var(--success)' }} />
                <span>Recent Customer Sales</span>
              </h4>
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Quantity</th>
                      <th>Total Amount</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.recent_sales.length > 0 ? (
                      stats.recent_sales.map((sale) => (
                        <tr key={sale.id}>
                          <td>{sale.product_name}</td>
                          <td>{sale.quantity} items</td>
                          <td style={{ fontWeight: 600, color: 'var(--success)' }}>
                            {formatCurrency(sale.sale_price * sale.quantity)}
                          </td>
                          <td>{new Date(sale.sale_date).toLocaleDateString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No sales transactions logged.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Purchases Table */}
            <div>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                <ShoppingBag size={16} style={{ color: 'var(--accent)' }} />
                <span>Recent Supplier Purchases</span>
              </h4>
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Supplier</th>
                      <th>Quantity</th>
                      <th>Unit Cost</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.recent_purchases.length > 0 ? (
                      stats.recent_purchases.map((pur) => (
                        <tr key={pur.id}>
                          <td>{pur.product_name}</td>
                          <td>{pur.supplier_name}</td>
                          <td>{pur.quantity} items</td>
                          <td style={{ fontWeight: 600 }}>{formatCurrency(pur.purchase_price)}</td>
                          <td>{new Date(pur.purchase_date).toLocaleDateString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No purchases logged.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Low Stock Sidebar Widget */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <span className="panel-title">Low Stock Alert List ({stats?.low_stock_count})</span>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {stats?.low_stock_items.length > 0 ? (
              stats.low_stock_items.map((item) => (
                <div key={item.id} style={{
                  padding: '16px',
                  backgroundColor: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderLeft: '4px solid var(--danger)'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 600 }}>{item.name}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Minimum safety: {item.min_threshold}</span>
                  </div>
                  <span className="badge badge-danger">
                    Qty: {item.quantity}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0', fontSize: '14px' }}>
                All inventory quantities are above safety thresholds!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
