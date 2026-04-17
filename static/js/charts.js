// Global Chart.js defaults for consistent styling
if (typeof Chart !== 'undefined') {
  Chart.defaults.font.family = "'Poppins', -apple-system, sans-serif";
  Chart.defaults.font.size = 12;
  Chart.defaults.color = '#718096';
  Chart.defaults.plugins.legend.position = 'bottom';
  Chart.defaults.plugins.tooltip.backgroundColor = '#1a3c5e';
  Chart.defaults.plugins.tooltip.titleFont = { family: "'Poppins', sans-serif", size: 13, weight: '600' };
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
  Chart.defaults.maintainAspectRatio = false;
}

const chartColors = {
  teal:   { bg: 'rgba(23,162,184,0.15)', border: '#17a2b8', hover: '#138496' },
  blue:   { bg: 'rgba(26,60,94,0.15)',   border: '#1a3c5e', hover: '#11273f' },
  green:  { bg: 'rgba(40,167,69,0.15)',  border: '#28a745', hover: '#218838' },
  red:    { bg: 'rgba(220,53,69,0.15)',  border: '#dc3545', hover: '#c82333' },
  amber:  { bg: 'rgba(255,193,7,0.15)',  border: '#ffc107', hover: '#e0a800' },
  gray:   { bg: 'rgba(226,232,240,0.5)', border: '#cbd5e1', hover: '#94a3b8' }
};

// Reusable Line Chart Factory
function createLineChart(canvasId, labels, datasets, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  
  const defaultOptions = {
    responsive: true,
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { position: 'top' } },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: 'rgba(0,0,0,0.05)' }, beginAtZero: false }
    },
    elements: { line: { tension: 0.4 }, point: { radius: 3, hoverRadius: 6 } }
  };

  return new Chart(canvas, {
    type: 'line',
    data: { labels, datasets },
    options: { ...defaultOptions, ...options }
  });
}

// Reusable Bar Chart Factory
function createBarChart(canvasId, labels, datasets, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  
  const defaultOptions = {
    responsive: true,
    plugins: { legend: { position: 'top' } },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: 'rgba(0,0,0,0.05)' }, beginAtZero: true }
    },
    borderWidth: 1,
    borderRadius: 4
  };

  return new Chart(canvas, {
    type: 'bar',
    data: { labels, datasets },
    options: { ...defaultOptions, ...options }
  });
}

// Reusable Doughnut Chart Factory
function createDoughnutChart(canvasId, labels, data, colors, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  
  const defaultOptions = {
    responsive: true,
    cutout: '70%',
    plugins: { legend: { position: 'right' } }
  };

  return new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: colors.map(c => chartColors[c].border),
        borderWidth: 0,
        hoverOffset: 4
      }]
    },
    options: { ...defaultOptions, ...options }
  });
}
