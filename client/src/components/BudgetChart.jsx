import React from 'react';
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
import { DollarSign, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';

// Register ChartJS plugins
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

export default function BudgetChart({ financials, daysCount = 1 }) {
  if (!financials) return null;

  const {
    totalBudget = 0,
    totalSpent = 0,
    remainingBudget = 0,
    isOverBudget = false,
    plannedBreakdown = {},
    expenseBreakdownByCategory = {}
  } = financials;

  // Aggregate category numbers
  const categories = ['Transport', 'Stay', 'Activities', 'Meals', 'Shopping', 'Other'];
  const categoryColors = [
    '#0284c7', // Transport (Sky Blue)
    '#8b5cf6', // Stay (Purple)
    '#f97316', // Activities (Orange)
    '#10b981', // Meals (Emerald)
    '#ec4899', // Shopping (Pink)
    '#64748b'  // Other (Slate)
  ];

  const categoryValues = categories.map(cat => {
    let sum = expenseBreakdownByCategory[cat] || 0;
    // Also include planned totals if no logged expenses yet for that category
    if (cat === 'Stay' && sum === 0) sum = plannedBreakdown.accommodation || 0;
    if (cat === 'Transport' && sum === 0) sum = plannedBreakdown.transport || 0;
    if (cat === 'Activities' && sum === 0) sum = plannedBreakdown.activities || 0;
    return sum;
  });

  const totalCalculated = categoryValues.reduce((a, b) => a + b, 0);
  const avgCostPerDay = daysCount > 0 ? (totalSpent > 0 ? totalSpent / daysCount : totalCalculated / daysCount) : 0;
  const budgetUtilization = totalBudget > 0 ? Math.round(((totalSpent > 0 ? totalSpent : totalCalculated) / totalBudget) * 100) : 0;

  // Doughnut Chart Data
  const doughnutData = {
    labels: categories,
    datasets: [
      {
        data: categoryValues.some(v => v > 0) ? categoryValues : [1],
        backgroundColor: categoryValues.some(v => v > 0) ? categoryColors : ['#e2e8f0'],
        borderWidth: 2,
        borderColor: '#ffffff',
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 12,
          padding: 14,
          font: { family: 'Plus Jakarta Sans', size: 12 }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return ` ${context.label}: $${context.raw.toLocaleString()}`;
          }
        }
      }
    },
    cutout: '72%'
  };

  // Bar Chart Data: Budget vs Spent
  const barData = {
    labels: ['Total Budget Cap', 'Estimated/Spent'],
    datasets: [
      {
        label: 'USD ($)',
        data: [totalBudget, totalSpent > 0 ? totalSpent : totalCalculated],
        backgroundColor: [
          '#10b981',
          isOverBudget || totalCalculated > totalBudget ? '#ef4444' : '#f97316'
        ],
        borderRadius: 8,
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` Amount: $${ctx.raw.toLocaleString()}`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `$${value}`
        }
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Overbudget Warning Alert */}
      {(isOverBudget || totalCalculated > totalBudget) ? (
        <div style={{
          background: '#fef2f2',
          border: '1.5px solid #ef4444',
          borderRadius: '12px',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          color: '#991b1b'
        }}>
          <AlertTriangle size={24} style={{ color: '#ef4444', flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Budget Alert: Estimated Costs Exceed Total Budget</div>
            <p style={{ fontSize: '0.825rem', marginTop: '2px', color: '#b91c1c' }}>
              Your current estimated expenses (${(totalSpent > 0 ? totalSpent : totalCalculated).toLocaleString()}) exceed your allocated budget of ${totalBudget.toLocaleString()} by ${( (totalSpent > 0 ? totalSpent : totalCalculated) - totalBudget ).toLocaleString()}. Consider adjusting activities or accommodations.
            </p>
          </div>
        </div>
      ) : (
        <div style={{
          background: '#ecfdf5',
          border: '1.5px solid #10b981',
          borderRadius: '12px',
          padding: '12px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: '#065f46'
        }}>
          <CheckCircle size={20} style={{ color: '#10b981', flexShrink: 0 }} />
          <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
            Budget on track: {budgetUtilization}% utilized (${(totalBudget - (totalSpent > 0 ? totalSpent : totalCalculated)).toLocaleString()} remaining)
          </span>
        </div>
      )}

      {/* 3 Metric Mini Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
        <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Total Budget
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '4px' }}>
            ${totalBudget.toLocaleString()}
          </div>
        </div>

        <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Est. Total Cost
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: totalCalculated > totalBudget ? 'var(--danger)' : 'var(--primary)', marginTop: '4px' }}>
            ${(totalSpent > 0 ? totalSpent : totalCalculated).toLocaleString()}
          </div>
        </div>

        <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
            Avg. Cost / Day
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--secondary)', marginTop: '4px' }}>
            ${Math.round(avgCostPerDay).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Visual Charts Container */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'center' }}>
        
        {/* Category Breakdown Doughnut */}
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px', height: '280px', display: 'flex', flexDirection: 'column' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px', textAlign: 'center' }}>
            Expense Breakdown by Category
          </h4>
          <div style={{ position: 'relative', flex: 1 }}>
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>

        {/* Budget vs Actual Bar */}
        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px', height: '280px', display: 'flex', flexDirection: 'column' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '8px', textAlign: 'center' }}>
            Budget vs Estimated Cost
          </h4>
          <div style={{ position: 'relative', flex: 1 }}>
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

      </div>

    </div>
  );
}
