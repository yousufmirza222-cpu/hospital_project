$(document).ready(function() {
  const md = getMockData();

  // 1. KPI Cards
  $('#kpiTotalUsers').text(md.allUsers.length);
  $('#kpiNewUsers').text(md.allUsers.filter(u => u.status === 'Active').length);

  // Simulate active sessions real-time update
  setInterval(() => {
    let current = parseInt($('#kpiSessions').text());
    let diff = Math.floor(Math.random() * 5) - 2; // -2 to +2
    current += diff;
    if(current < 100) current = 100;
    $('#kpiSessions').text(current);
  }, 5000);

  // 2. Audit Log
  const $auditTbody = $('#auditTbody');
  
  function renderAudit(filter = '') {
    $auditTbody.empty();
    let logs = md.auditLog;
    if(filter) {
      logs = logs.filter(l => l.type === filter);
    }
    
    if(logs.length === 0){
        $auditTbody.append('<tr><td colspan="4" class="text-center py-4 text-muted">No events found.</td></tr>');
        return;
    }

    logs.forEach(l => {
      let badge = 'bg-secondary';
      if(l.type === 'Admin Action') badge = 'bg-danger';
      if(l.type === 'Record Update') badge = 'bg-primary';
      if(l.type === 'Data Access') badge = 'bg-info';

      $auditTbody.append(`
        <tr>
          <td class="text-nowrap text-muted">${l.timestamp}</td>
          <td><span class="badge ${badge} bg-opacity-10 text-dark border">${l.type}</span></td>
          <td class="fw-500">${l.user}</td>
          <td>${l.description}</td>
        </tr>
      `);
    });
  }
  
  renderAudit();

  $('#auditFilter').on('change', function() {
    renderAudit($(this).val());
  });

  // Export CSV via Blob
  $('#exportAuditBtn').on('click', function() {
    let csv = 'Time,Type,User,Description\n';
    const filter = $('#auditFilter').val();
    let logs = md.auditLog;
    if(filter) logs = logs.filter(l => l.type === filter);
    
    logs.forEach(l => {
      csv += `"${l.timestamp}","${l.type}","${l.user}","${l.description}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "audit_log_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showToast('Export successful', 'success');
  });

  // 3. Charts
  // Live Server Response Chart
  const liveCtx = document.getElementById('liveResponseChart');
  let liveChart;
  const initialData = Array(20).fill(0).map(() => Math.floor(Math.random() * 20) + 15);
  const labels = Array(20).fill('');

  if(liveCtx) {
    liveChart = new Chart(liveCtx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Response Time (ms)',
          data: initialData,
          borderColor: chartColors.teal.border,
          backgroundColor: chartColors.teal.bg,
          fill: true,
          tension: 0.4,
          pointRadius: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { display: false }, y: { beginAtZero: false, min: 10, max: 100 } },
        animation: { duration: 0 }
      }
    });

    // Simulate live push
    setInterval(() => {
      const val = Math.floor(Math.random() * 30) + 15;
      if(Math.random() > 0.95) liveChart.data.datasets[0].data.push(val + 40); // occasional spike
      else liveChart.data.datasets[0].data.push(val);
      
      liveChart.data.datasets[0].data.shift();
      liveChart.update();
      $('#livePingBadge').text(val + 'ms');
    }, 2000);
  }

  // Upload Chart
  const upCtx = document.getElementById('uploadChart');
  if(upCtx){
    new Chart(upCtx, {
        type: 'bar',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Uploads (GB)',
                data: [12, 19, 15, 25, 22, 10, 8],
                backgroundColor: chartColors.blue.bg,
                borderColor: chartColors.blue.border,
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { x: { grid: { display: false } }, y: { beginAtZero: true } }
        }
    });
  }

});
