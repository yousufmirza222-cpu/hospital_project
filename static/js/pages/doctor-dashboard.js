$(document).ready(function() {
  const md = getMockData();
  const docData = md.doctor;

  // 1. Today's Schedule
  const $scheduleList = $('#scheduleList');
  $('#todayCount').text(docData.todaySchedule.length);
  
  if (docData.todaySchedule.length === 0) {
    $scheduleList.html('<div class="p-4 text-center text-muted">No appointments scheduled for today.</div>');
  } else {
    docData.todaySchedule.forEach(apt => {
      let isPresent = apt.status === 'Present';
      $scheduleList.append(`
        <div class="list-group-item d-flex justify-content-between align-items-center py-3 border-0 border-bottom border-light schedule-row" data-id="${apt.patientId}" style="cursor:pointer;">
          <div class="d-flex align-items-center gap-3">
            <div class="bg-light text-dark rounded px-3 py-2 text-center border">
              <div class="fw-bold fs-5 lh-1">${apt.time}</div>
            </div>
            <div>
              <h6 class="mb-1 fw-600 text-dark">${apt.patientName} <span class="text-xs text-muted ms-1">(${apt.patientId})</span></h6>
              <div class="text-sm text-muted"><i class="bi bi-tag me-1"></i>${apt.type}</div>
            </div>
          </div>
          <div>
            <div class="form-check form-switch">
              <input class="form-check-input status-toggle" type="checkbox" data-id="${apt.id}" ${isPresent ? 'checked' : ''}>
              <label class="form-check-label text-xs">${isPresent ? 'Present' : 'Pending'}</label>
            </div>
          </div>
        </div>
      `);
    });
  }

  // Row Expansion
  $(document).on('click', '.schedule-row', function(e) {
    if($(e.target).hasClass('form-check-input') || $(e.target).hasClass('status-toggle')) return;
    
    // Toggle existing expanded details
    $('.pt-detail-box').slideUp(200, function(){ $(this).remove() });
    
    const isExpanded = $(this).data('expanded');
    $('.schedule-row').data('expanded', false).removeClass('bg-light');
    
    if(!isExpanded) {
      $(this).data('expanded', true).addClass('bg-light');
      const ptId = $(this).data('id');
      const pt = docData.patients.find(p => p.id === ptId);
      if(pt) {
        $(this).after(`
          <div class="pt-detail-box p-3 bg-white border-start border-4 border-primary" style="display:none; margin-left: 80px;">
            <div class="row text-sm">
              <div class="col-4"><strong>Age:</strong> ${pt.age}</div>
              <div class="col-4"><strong>Gender:</strong> ${pt.gender}</div>
              <div class="col-4"><strong>Condition:</strong> ${pt.condition}</div>
            </div>
            <div class="mt-2 text-end">
              <a href="/doctor/records/${pt.id}" class="btn btn-xs btn-outline-primary py-0">View History</a>
            </div>
          </div>
        `);
        $(this).next('.pt-detail-box').slideDown(200);
      }
    }
  });

  $(document).on('change', '.status-toggle', function() {
    $(this).next('label').text($(this).is(':checked') ? 'Present' : 'Pending');
    showToast('Patient status updated', 'success', 2000);
  });

  // 2. Charts
  const condData = docData.stats.patientsByCondition;
  createDoughnutChart('conditionChart', Object.keys(condData), Object.values(condData), ['amber', 'blue', 'red', 'gray'], {
    cutout: '65%'
  });

  const flowData = docData.stats.newVsReturning;
  createBarChart('patientFlowChart', flowData.map(d => d.month), [
    {
      label: 'Returning',
      data: flowData.map(d => d.returning),
      backgroundColor: chartColors.blue.bg,
      borderColor: chartColors.blue.border
    },
    {
      label: 'New Patients',
      data: flowData.map(d => d.new),
      backgroundColor: chartColors.teal.bg,
      borderColor: chartColors.teal.border
    }
  ], {
    scales: { x: { stacked: true }, y: { stacked: true } }
  });

  // 3. Search
  $('#patientSearch').on('keyup', function() {
    const q = $(this).val().toLowerCase();
    const $res = $('#searchResults');
    $res.empty();

    if(q.length < 2) {
      $res.addClass('d-none');
      return;
    }

    const matches = docData.patients.filter(p => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)).slice(0,5);
    
    if(matches.length > 0) {
      matches.forEach(p => {
        $res.append(`<a href="#" class="list-group-item list-group-item-action search-hit" data-id="${p.id}">${p.name} <span class="text-muted text-xs ms-2">${p.id}</span></a>`);
      });
      $res.removeClass('d-none');
    } else {
      $res.append(`<div class="list-group-item text-muted">No matches</div>`);
      $res.removeClass('d-none');
    }
  });

  $(document).on('click', '.search-hit', function(e) {
    e.preventDefault();
    const ptId = $(this).data('id');
    const pt = docData.patients.find(p => p.id === ptId);
    
    if(pt) {
      $('#qName').text(pt.name);
      $('#qId').text(pt.id);
      $('#qAge').text(pt.age);
      $('#qCondition').text(pt.condition);
      $('#qLink').attr('href', `/doctor/records/${pt.id}`);
      $('#patientQuickCard').removeClass('d-none');
    }
    
    $('#searchResults').addClass('d-none');
    $('#patientSearch').val('');
  });

  // Hide search results on document click
  $(document).on('click', function(e) {
    if(!$(e.target).closest('#patientSearch, #searchResults').length) {
      $('#searchResults').addClass('d-none');
    }
  });

  // 4. Notes Form
  // Populate dropdown
  docData.patients.forEach(p => {
    $('#notePatient').append(`<option value="${p.id}">${p.name} (${p.id})</option>`);
  });

  $('#noteContent').on('keyup', function() {
    $('#noteCount').text($(this).val().length);
  });

  $('#notesForm').on('submit', function(e) {
    e.preventDefault();
    const ptId = $('#notePatient').val();
    const val = $('#noteContent').val();
    
    md.pendingNotes = md.pendingNotes || [];
    md.pendingNotes.push({ patientId: ptId, note: val, date: new Date().toISOString() });
    saveMockData(md);
    
    showToast('Clinical note saved successfully!', 'success');
    $('#noteContent').val('');
    $('#noteCount').text('0');
    $('#notePatient').val('');
  });

});
