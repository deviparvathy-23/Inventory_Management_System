import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { BarChart3, TrendingUp, DollarSign, Wallet, FileText } from 'lucide-react';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('sales');
  
  // Analytics states
  const [salesReport, setSalesReport] = useState([]);
  const [salesPeriod, setSalesPeriod] = useState('daily');
  const [profitSummary, setProfitSummary] = useState(null);
  const [inventoryReport, setInventoryReport] = useState([]);
  const [loading, setLoading] = useState(true);

  const { addToast } = useToast();

  const fetchSalesReport = async () => {
    try {
      const response = await api.get(`/api/reports/sales?period=${salesPeriod}`);
      setSalesReport(response.data);
    } catch (e) {
      console.error(e);
      addToast('Failed to load sales report.', 'danger');
    }
  };

  const fetchReportsData = async () => {
    setLoading(true);
    try {
      const [profitRes, invRes] = await Promise.all([
        api.get('/api/reports/profit-summary'),
        api.get('/api/reports/inventory')
      ]);
      setProfitSummary(profitRes.data);
      setInventoryReport(invRes.data);
      await fetchSalesReport();
    } catch (e) {
      console.error(e);
      addToast('Failed to load report statistics.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  // Sync sales aggregated details on period toggle
  useEffect(() => {
    if (!loading) {
      fetchSalesReport();
    }
  }, [salesPeriod]);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  // Harmonious Charting Colors
  const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="page-container">
      {/* Tabs Menu */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '32px', gap: '8px' }}>
        <button 
          onClick={() => setActiveTab('sales')}
          className="btn"
          style={{
            backgroundColor: activeTab === 'sales' ? 'var(--bg-tertiary)' : 'transparent',
            color: activeTab === 'sales' ? 'var(--text-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'sales' ? '2px solid var(--accent)' : 'none',
            borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
            padding: '12px 24px',
            fontSize: '15px'
          }}
        >
          <BarChart3 size={16} />
          <span>Sales Reports</span>
        </button>
        <button 
          onClick={() => setActiveTab('profit')}
          className="btn"
          style={{
            backgroundColor: activeTab === 'profit' ? 'var(--bg-tertiary)' : 'transparent',
            color: activeTab === 'profit' ? 'var(--text-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'profit' ? '2px solid var(--accent)' : 'none',
            borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
            padding: '12px 24px',
            fontSize: '15px'
          }}
        >
          <DollarSign size={16} />
          <span>Profit & Loss</span>
        </button>
        <button 
          onClick={() => setActiveTab('inventory')}
          className="btn"
          style={{
            backgroundColor: activeTab === 'inventory' ? 'var(--bg-tertiary)' : 'transparent',
            color: activeTab === 'inventory' ? 'var(--text-primary)' : 'var(--text-secondary)',
            borderBottom: activeTab === 'inventory' ? '2px solid var(--accent)' : 'none',
            borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
            padding: '12px 24px',
            fontSize: '15px'
          }}
        >
          <FileText size={16} />
          <span>Inventory Valuation</span>
        </button>
      </div>

      {/* Tab: Sales Analytics */}
      {activeTab === 'sales' && (
        <div>
          <div className="flex-between mb-6">
            <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>View sales revenue and volume statistics.</span>
            
            {/* Daily/Monthly toggles */}
            <div style={{ display: 'flex', gap: '8px', backgroundColor: 'var(--bg-secondary)', padding: '4px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <button 
                onClick={() => setSalesPeriod('daily')} 
                className="btn btn-sm"
                style={{ 
                  backgroundColor: salesPeriod === 'daily' ? 'var(--bg-tertiary)' : 'transparent',
                  color: salesPeriod === 'daily' ? 'var(--text-primary)' : 'var(--text-secondary)'
                }}
              >
                Daily
              </button>
              <button 
                onClick={() => setSalesPeriod('monthly')} 
                className="btn btn-sm"
                style={{ 
                  backgroundColor: salesPeriod === 'monthly' ? 'var(--bg-tertiary)' : 'transparent',
                  color: salesPeriod === 'monthly' ? 'var(--text-primary)' : 'var(--text-secondary)'
                }}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* Bar Chart Container */}
          <div className="dashboard-panel mb-6">
            <span className="panel-title mb-6" style={{ display: 'block' }}>Sales Performance Chart</span>
            <div style={{ width: '100%', height: 320 }}>
              {salesReport.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesReport}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="label" stroke="var(--text-secondary)" fontSize={11} />
                    <YAxis yAxisId="left" stroke="var(--text-secondary)" fontSize={11} />
                    <YAxis yAxisId="right" orientation="right" stroke="var(--text-secondary)" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="total_revenue" name="Revenue (₹)" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="right" dataKey="total_quantity" name="Quantity Sold" fill="var(--success)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontSize: '14px' }}>
                  No transaction records registered.
                </div>
              )}
            </div>
          </div>

          {/* Table Breakdown */}
          <div className="dashboard-panel">
            <span className="panel-title mb-4" style={{ display: 'block' }}>Sales Records Breakdown</span>
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Reporting Date</th>
                    <th>Volume Sold</th>
                    <th>Total Revenue</th>
                    <th>Avg Invoice Price</th>
                  </tr>
                </thead>
                <tbody>
                  {salesReport.map((row, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600 }}>{row.label}</td>
                      <td>{row.total_quantity} items</td>
                      <td style={{ color: 'var(--success)', fontWeight: 600 }}>{formatCurrency(row.total_revenue)}</td>
                      <td>{row.total_quantity > 0 ? formatCurrency(row.total_revenue / row.total_quantity) : '₹0.00'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Profit & Loss */}
      {activeTab === 'profit' && (
        <div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
            Overview of total cash sales revenue versus inventory asset acquisition costs.
          </p>

          <div className="card-grid">
            <div className="stat-card">
              <div className="stat-info">
                <span className="stat-label">Gross Revenue</span>
                <span className="stat-value" style={{ color: 'var(--text-primary)' }}>{formatCurrency(profitSummary?.total_revenue)}</span>
              </div>
              <div className="stat-icon-wrapper icon-blue">
                <DollarSign size={24} />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <span className="stat-label">Cost of Goods Sold (COGS)</span>
                <span className="stat-value" style={{ color: 'var(--text-secondary)' }}>{formatCurrency(profitSummary?.total_cogs)}</span>
              </div>
              <div className="stat-icon-wrapper icon-orange">
                <Wallet size={24} />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <span className="stat-label">Net Profit Margin</span>
                <span className="stat-value" style={{ color: 'var(--success)' }}>{formatCurrency(profitSummary?.net_profit)}</span>
              </div>
              <div className="stat-icon-wrapper icon-green">
                <TrendingUp size={24} />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-info">
                <span className="stat-label">Net Return Margin</span>
                <span className="stat-value" style={{ color: 'var(--accent)' }}>{profitSummary?.profit_margin_percent}%</span>
              </div>
              <div className="stat-icon-wrapper icon-blue">
                <BarChart3 size={24} />
              </div>
            </div>
          </div>

          {/* Formulas Panel */}
          <div className="dashboard-panel">
            <span className="panel-title mb-6" style={{ display: 'block' }}>Accounting Calculations Explained</span>
            <div style={{ lineHeight: '1.8', fontSize: '15px', color: 'var(--text-secondary)' }}>
              <p style={{ marginBottom: '16px' }}>
                Inventory profit margins are evaluated dynamically based on transaction logs:
              </p>
              <ul style={{ listStyleType: 'disc', paddingLeft: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <li>
                  <strong>Gross Revenue</strong>: The aggregate invoice dollars earned (Quantity Sold * Unit Sale Price).
                </li>
                <li>
                  <strong>Cost of Goods Sold (COGS)</strong>: The original acquisition cost of the sold stock items (Quantity Sold * Original Buying Price).
                </li>
                <li>
                  <strong>Net Profit Margin</strong>: The actual financial margin earned on sales, calculated as <code>Revenue - COGS</code>.
                </li>
                <li>
                  <strong>Net Return Margin</strong>: The percentage efficiency of sales operations, calculated as <code>(Net Profit / Gross Revenue) * 100</code>.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Inventory Valuation */}
      {activeTab === 'inventory' && (
        <div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
            Detailed breakdown of stock assets and financial valuation distributed across categories.
          </p>

          <div className="dashboard-row">
            {/* Table */}
            <div className="dashboard-panel">
              <span className="panel-title mb-4" style={{ display: 'block' }}>Category Asset Valuation</span>
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Category Name</th>
                      <th>Product Count</th>
                      <th>Stock Quantity</th>
                      <th>Asset Valuation Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventoryReport.map((row, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 600 }}>{row.category}</td>
                        <td>{row.product_count} items</td>
                        <td>{row.total_stock} units</td>
                        <td style={{ fontWeight: 600, color: 'var(--accent)' }}>{formatCurrency(row.valuation)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Valuation Donut Chart */}
            <div className="dashboard-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span className="panel-title mb-6" style={{ width: '100%', textAlign: 'left' }}>Valuation Share</span>
              
              <div style={{ width: '100%', height: 240 }}>
                {inventoryReport.length > 0 && inventoryReport.some(r => r.valuation > 0) ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={inventoryReport.filter(r => r.valuation > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="valuation"
                        nameKey="category"
                      >
                        {inventoryReport.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontSize: '14px' }}>
                    No stock valuation recorded.
                  </div>
                )}
              </div>
              
              {/* Custom Legend */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '16px', justifyContent: 'center' }}>
                {inventoryReport.map((row, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}></div>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {row.category} ({row.valuation > 0 ? formatCurrency(row.valuation) : '₹0.00'})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
