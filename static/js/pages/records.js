$(document).ready(function() {
  const md = getMockData();
  const currentUser = JSON.parse(sessionStorage.getItem('healthUser'));
  
  if (!md.patientsData) {
      md.patientsData = { 'P001': md.patient };
  }
  
  let records = [];
  if (md.patientsData[currentUser.id]) {
      records = md.patientsData[currentUser.id].records;
  } else if (currentUser.id === 'P001') {
      records = md.patient.records;
  }

  // Render rows
  const $tbody = $('#recordsTable tbody');
  records.forEach(rec => {
    let statusClass = 'bg-secondary';
    if(rec.status === 'Final' || rec.status === 'Reviewed') statusClass = 'bg-success';
    if(rec.status === 'Active') statusClass = 'bg-primary';

    $tbody.append(`
      <tr>
        <td data-sort="${rec.date}">${new Date(rec.date).toLocaleDateString()}</td>
        <td>${rec.type}</td>
        <td><span class="fw-500">${rec.diagnosis}</span></td>
        <td>${rec.doctor}</td>
        <td><span class="badge ${statusClass}">${rec.status}</span></td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary view-record-btn me-2" data-id="${rec.id}"><i class="bi bi-eye"></i> View</button>
          <button class="btn btn-sm btn-outline-secondary dl-record-btn"><i class="bi bi-download"></i></button>
        </td>
      </tr>
    `);
  });

  // Init DataTable
  const table = $('#recordsTable').DataTable({
    pageLength: 10,
    lengthMenu: [10, 25, 50],
    order: [[0, 'desc']],
    dom: '<"row"<"col-md-6"l><"col-md-6"f>>rt<"row"<"col-md-6"i><"col-md-6"p>>'
  });

  // Custom Filtering Logic
  $.fn.dataTable.ext.search.push(function(settings, data, dataIndex) {
    const typeFilt = $('#typeFilter').val();
    const dateFrom = $('#dateFrom').val();
    const dateTo = $('#dateTo').val();
    
    const rowType = data[1];
    // We sort via column 0 implicitly but let's parse the date string (e.g., mm/dd/yyyy)
    const rowDateStr = data[0]; 
    const rowDate = new Date(rowDateStr);

    if (typeFilt && rowType !== typeFilt) return false;
    
    if (dateFrom) {
      if (rowDate < new Date(dateFrom)) return false;
    }
    if (dateTo) {
      if (rowDate > new Date(dateTo)) return false;
    }

    return true;
  });

  $('#typeFilter, #dateFrom, #dateTo').on('change', function() {
    table.draw();
  });

  $('#resetFilterBtn').on('click', function() {
    $('#typeFilter').val('');
    $('#dateFrom').val('');
    $('#dateTo').val('');
    table.search('');
    table.draw();
  });

  // Action Buttons
  $(document).on('click', '.view-record-btn', function() {
    const rId = $(this).data('id');
    const rec = records.find(r => r.id === rId);
    
    if(!rec) return;

    const modalHtml = `
      <div class="modal-header">
        <h5 class="modal-title">Record Details: ${rec.id}</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body p-0">
        <!-- Tabs Nav -->
        <ul class="nav nav-tabs px-3 pt-3" id="recordTabs" role="tablist">
          <li class="nav-item" role="presentation">
            <button class="nav-link active" id="overview-tab" data-bs-toggle="tab" data-bs-target="#overview" type="button" role="tab">Overview</button>
          </li>
          <li class="nav-item" role="presentation">
            <button class="nav-link" id="values-tab" data-bs-toggle="tab" data-bs-target="#values" type="button" role="tab">Lab Values</button>
          </li>
          <li class="nav-item" role="presentation">
            <button class="nav-link" id="notes-tab" data-bs-toggle="tab" data-bs-target="#notes" type="button" role="tab">Doctor Notes</button>
          </li>
        </ul>
        
        <!-- Tabs Content -->
        <div class="tab-content p-4" id="recordTabContent">
          <div class="tab-pane fade show active" id="overview" role="tabpanel">
            <div class="row">
              <div class="col-sm-6 mb-3">
                <span class="text-muted d-block text-xs text-uppercase">Type</span>
                <span class="fw-500">${rec.type}</span>
              </div>
              <div class="col-sm-6 mb-3">
                <span class="text-muted d-block text-xs text-uppercase">Date</span>
                <span class="fw-500">${new Date(rec.date).toLocaleDateString()}</span>
              </div>
              <div class="col-sm-6 mb-3">
                <span class="text-muted d-block text-xs text-uppercase">Doctor</span>
                <span class="fw-500">${rec.doctor}</span>
              </div>
              <div class="col-sm-6 mb-3">
                <span class="text-muted d-block text-xs text-uppercase">Status</span>
                <span class="fw-500">${rec.status}</span>
              </div>
              <div class="col-12 mb-3">
                <span class="text-muted d-block text-xs text-uppercase">Diagnosis / Reason</span>
                <span class="fw-500">${rec.diagnosis}</span>
              </div>
            </div>
          </div>
          <div class="tab-pane fade" id="values" role="tabpanel">
            ${rec.type === 'Lab Report' ? `
              <table class="table table-sm table-bordered">
                <thead><tr><th>Test</th><th>Result</th><th>Ref Range</th></tr></thead>
                <tbody>
                  <tr><td>Hemoglobin</td><td>14.2 g/dL</td><td>13.8 - 17.2</td></tr>
                  <tr><td>WBC</td><td>6.5 k/uL</td><td>4.5 - 11.0</td></tr>
                  <tr><td>Platelets</td><td>250 k/uL</td><td>150 - 450</td></tr>
                </tbody>
              </table>
            ` : '<p class="text-muted text-center my-4">No lab values associated with this record.</p>'}
          </div>
          <div class="tab-pane fade" id="notes" role="tabpanel">
            <div class="bg-light p-3 rounded border">
              Patient is responding well to current treatment. Continue medication and schedule follow-up in 3 months.
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-primary" data-bs-dismiss="modal">Close</button>
      </div>
    `;

    $('#globalModalContent').html(modalHtml);
    new bootstrap.Modal(document.getElementById('globalModal')).show();
  });

  $(document).on('click', '.dl-record-btn', function() {
    // Fake file download using Blob API
    const content = "Medical Record Data\n\nConfidential Data Exported.";
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "record_export.txt";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Download started', 'info');
  });

});
