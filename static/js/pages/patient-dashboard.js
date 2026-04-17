$(document).ready(function() {
  const data = getMockData();
  const currentUser = JSON.parse(sessionStorage.getItem('healthUser'));
  
  if (!data.patientsData) {
      data.patientsData = { 'P001': data.patient };
  }
  
  let patData = data.patientsData[currentUser.id];
  if (!patData) {
      patData = { 
        vitals: { bloodPressure: [], heartRate: [], bloodGlucose: [] },
        appointments: [],
        records: [],
        alerts: []
      };
      data.patientsData[currentUser.id] = patData;
      saveMockData(data);
  }

  const v = patData.vitals;
  const bpHistory = v.bloodPressure;
  const hrHistory = v.heartRate;

  // 1. Populate Metrics Cards
  if (bpHistory.length > 0) {
    const latestBP = bpHistory[bpHistory.length - 1];
    $('#bpValue').text(`${latestBP.systolic}/${latestBP.diastolic}`);
    
    // Evaluate Status
    const bpStatus = $('#bpStatus');
    if (latestBP.systolic < 120 && latestBP.diastolic < 80) {
      bpStatus.html('<i class="bi bi-check-circle-fill me-1"></i>Normal').addClass('text-success');
    } else if (latestBP.systolic >= 140 || latestBP.diastolic >= 90) {
      bpStatus.html('<i class="bi bi-exclamation-triangle-fill me-1"></i>High').addClass('text-danger');
    } else {
      bpStatus.html('<i class="bi bi-exclamation-circle-fill me-1"></i>Elevated').addClass('text-warning text-dark');
    }
  }

  if (hrHistory.length > 0) {
    const latestHR = hrHistory[hrHistory.length - 1];
    $('#hrValue').text(`${latestHR.bpm} bpm`);
    
    // Sparkline
    const sparkCanvas = document.getElementById('hrSparkline');
    if (sparkCanvas) {
      new Chart(sparkCanvas, {
        type: 'line',
        data: {
          labels: hrHistory.map(h => ''),
          datasets: [{
            data: hrHistory.map(h => h.bpm),
            borderColor: chartColors.red.border,
            borderWidth: 2,
            tension: 0.4,
            pointRadius: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: { x: { display: false }, y: { display: false, min: 50, max: 100 } }
        }
      });
    }
  }

  // Appts
  const upcomingApt = patData.appointments.filter(a => a.status !== 'Cancelled');
  $('#aptCount').text(upcomingApt.length);
  if (upcomingApt.length > 0) {
    $('#aptNext').text(new Date(upcomingApt[0].date).toLocaleDateString('en-US', {month: 'short', day: 'numeric'}));
  }

  // Prescriptions
  const activeRx = patData.records.filter(r => r.type === 'Prescription' && r.status === 'Active');
  $('#rxCount').text(activeRx.length);
  if (activeRx.length > 0) {
    $('#rxLatest').text(activeRx[0].diagnosis);
  }

  // 2. Health Alerts
  let dismissedAlerts = JSON.parse(localStorage.getItem('dismissedAlerts') || '[]');
  const $alertsBox = $('#alertsContainer');
  let activeAlerts = 0;
  
  patData.alerts.forEach(alert => {
    if (!dismissedAlerts.includes(alert.id)) {
      activeAlerts++;
      const iconMap = { critical: 'exclamation-octagon', warning: 'exclamation-triangle', normal: 'info-circle' };
      $alertsBox.append(`
        <div class="health-alert ${alert.severity}" id="alert-${alert.id}">
          <i class="bi bi-${iconMap[alert.severity]} mt-1 fs-5"></i>
          <div>${alert.message}</div>
          <i class="bi bi-x-lg alert-close" data-id="${alert.id}"></i>
        </div>
      `);
    }
  });

  $('.alert-close').on('click', function() {
    const id = $(this).data('id');
    dismissedAlerts.push(id);
    localStorage.setItem('dismissedAlerts', JSON.stringify(dismissedAlerts));
    $(`#alert-${id}`).fadeOut();
  });

  // 3. Health Trend Chart
  let trendChart;
  function renderChart(days) {
    const dates = v.bloodPressure.map(b => new Date(b.date));
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    // Mock filtering logic - our mock data is static, so we'll just slice it for effect
    let sliceCount = days === 7 ? -2 : (days === 30 ? -5 : 0);
    const labels = v.bloodPressure.slice(sliceCount).map(b => new Date(b.date).toLocaleDateString('en-US', {month:'short', day:'numeric'}));
    const sysData = v.bloodPressure.slice(sliceCount).map(b => b.systolic);
    const diaData = v.bloodPressure.slice(sliceCount).map(b => b.diastolic);
    const bgData = v.bloodGlucose.slice(sliceCount).map(b => b.level); // approximate alignment
    
    if (trendChart) trendChart.destroy();
    
    const canvas = document.getElementById('healthTrendChart');
    if (canvas) {
      trendChart = createLineChart('healthTrendChart', labels, [
        {
          label: 'Systolic BP',
          data: sysData,
          borderColor: chartColors.red.border,
          backgroundColor: chartColors.red.bg,
          fill: true
        },
        {
          label: 'Diastolic BP',
          data: diaData,
          borderColor: chartColors.blue.border,
          backgroundColor: 'transparent'
        },
        {
          label: 'Blood Glucose',
          data: bgData,
          borderColor: chartColors.teal.border,
          backgroundColor: chartColors.teal.bg,
          fill: true
        }
      ]);
    }
  }

  renderChart(30);

  $('.period-btn').on('click', function() {
    $('.period-btn').removeClass('active');
    $(this).addClass('active');
    renderChart(parseInt($(this).data('period')));
  });

  // 4. Appointments List
  const $aptList = $('#appointmentsList');
  if (upcomingApt.length === 0) {
    $aptList.html('<div class="list-group-item border-0 text-center py-4 text-muted border-bottom-0"><p class="mb-0">No upcoming appointments.</p></div>');
  } else {
    upcomingApt.slice(0, 3).forEach(apt => {
        const badgeClass = apt.status === 'Confirmed' ? 'status-confirmed' : 'status-pending';
        $aptList.append(`
        <div class="list-group-item d-flex justify-content-between align-items-center py-3 border-0 border-bottom border-light">
          <div class="d-flex align-items-center gap-3">
            <div class="bg-primary bg-opacity-10 text-primary rounded-3 text-center p-2" style="min-width: 55px;">
              <div class="text-xs fw-bold text-uppercase">${new Date(apt.date).toLocaleDateString('en-US', {month:'short'})}</div>
              <div class="fs-5 fw-bold lh-1">${new Date(apt.date).getDate()}</div>
            </div>
            <div>
              <h6 class="mb-1 fw-600 text-dark">${apt.doctor}</h6>
              <div class="text-xs text-muted mb-1"><i class="bi bi-clock me-1"></i>${apt.time} • ${apt.specialty}</div>
              <span class="badge badge-status ${badgeClass}">${apt.status}</span>
            </div>
          </div>
        </div>
        `);
    });
  }

  // 5. Recent Records
  const $recordsBody = $('#recentRecordsBody');
  const recentRecs = patData.records.slice(0, 5);
  recentRecs.forEach(rec => {
    $recordsBody.append(`
      <tr>
        <td class="text-nowrap">${new Date(rec.date).toLocaleDateString()}</td>
        <td><span class="fw-500">${rec.type}</span><br><span class="text-xs text-muted">${rec.diagnosis}</span></td>
        <td>${rec.doctor}</td>
        <td>
          <button class="btn btn-sm btn-light text-primary border rounded-circle ms-2" title="Download"><i class="bi bi-download"></i></button>
        </td>
      </tr>
    `);
  });

  // 6. Book Appointment Modal
  $('#bookAptBtn').on('click', function() {
    const content = `
      <div class="modal-header border-bottom-0">
        <h5 class="modal-title fw-bold">Book Appointment</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body pt-0">
        <form id="bookForm">
          <div class="mb-3">
            <label class="form-label">Doctor</label>
            <select class="form-select" id="bookDoctor" required>
              <option value="">Select a doctor...</option>
              <option value="Dr. Sarah Malik|Cardiology">Dr. Sarah Malik (Cardiology)</option>
              <option value="Dr. John Doe|General">Dr. John Doe (General)</option>
            </select>
          </div>
          <div class="row mb-3">
            <div class="col-6">
              <label class="form-label">Date</label>
              <input type="date" class="form-control" id="bookDate" required>
            </div>
            <div class="col-6">
              <label class="form-label">Time</label>
              <select class="form-select" id="bookTime" required>
                <option value="">Select time...</option>
                <option value="09:00">09:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="14:00">02:00 PM</option>
                <option value="15:00">03:00 PM</option>
              </select>
            </div>
          </div>
          <div class="mb-4">
            <label class="form-label">Reason</label>
            <textarea class="form-control" rows="3" id="bookReason"></textarea>
          </div>
          <button type="submit" class="btn btn-primary w-100">Confirm Booking</button>
        </form>
      </div>
    `;
    $('#globalModalContent').html(content);
    
    // Block past dates
    const today = new Date().toISOString().split('T')[0];
    $('#bookDate').attr('min', today);

    const modal = new bootstrap.Modal(document.getElementById('globalModal'));
    modal.show();

    $('#bookForm').on('submit', function(e) {
      e.preventDefault();
      const docVal = $('#bookDoctor').val().split('|');
      const newApt = {
        id: 'APT' + Math.floor(Math.random() * 1000),
        doctor: docVal[0],
        specialty: docVal[1],
        date: $('#bookDate').val(),
        time: $('#bookTime').val(),
        status: 'Pending'
      };
      
      const md = getMockData();
      if (!md.patientsData) {
          md.patientsData = { 'P001': md.patient };
      }
      if (!md.patientsData[currentUser.id]) {
          md.patientsData[currentUser.id] = { vitals: { bloodPressure: [], heartRate: [], bloodGlucose: [] }, appointments: [], records: [], alerts: [] };
      }
      md.patientsData[currentUser.id].appointments.push(newApt);
      saveMockData(md);
      
      modal.hide();
      showToast('Appointment requested successfully. Checking doctor availability...', 'success');
      
      // Auto-reload simple
      setTimeout(() => window.location.reload(), 1500);
    });
  });

});
