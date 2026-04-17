function showToast(message, type = 'success', duration = 4000) {
  const icons = { 
    success: 'check-circle-fill', 
    danger: 'exclamation-triangle-fill', 
    warning: 'exclamation-circle-fill', 
    info: 'info-circle-fill' 
  };
  
  const bgColors = {
    success: 'bg-success',
    danger: 'bg-danger',
    warning: 'bg-warning text-dark',
    info: 'bg-info'
  };

  const textClass = type === 'warning' ? 'text-dark' : 'text-white';

  const html = `
    <div class="toast align-items-center ${textClass} ${bgColors[type]} border-0 show mb-2" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <div class="toast-body d-flex align-items-center">
          <i class="bi bi-${icons[type]} me-2 fs-5"></i>
          <div>${message}</div>
        </div>
        <button type="button" class="btn-close ${type !== 'warning' ? 'btn-close-white' : ''} me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    </div>`;

  const $toast = $(html).appendTo('#toastContainer');
  
  // Auto dismiss
  setTimeout(() => {
    $toast.fadeOut(400, function() { 
      $(this).remove(); 
    });
  }, duration);
}
