$(document).ready(function() {
  // Session check: redirect to login if no sessionStorage user
  const currentUser = JSON.parse(sessionStorage.getItem('healthUser'));
  const publicPages = ['/login', '/register'];
  const currentPath = window.location.pathname;
  const isPublicPage = publicPages.some(p => currentPath === p || currentPath.endsWith(p));

  if (!currentUser && !isPublicPage && currentPath !== '/') {
    window.location.href = '/login';
    return;
  }

  if (currentUser) {
    // Set role on body
    $('body').attr('data-role', currentUser.role);
    
    // Update topnav user details
    $('#userName').text(currentUser.name);
    if (currentUser.profilePic) {
      $('#topAvatarInitial').hide();
      $('#topAvatarImg').attr('src', currentUser.profilePic).show();
    } else {
      $('#topAvatarInitial').text(currentUser.name.charAt(0).toUpperCase()).show();
      $('#topAvatarImg').hide();
    }
    
    // Update sidebar UI for role
    $('#sidebarRoleBadge').text(currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1));
    $(`.role-menu.${currentUser.role}-menu`).show();
  }

  // Sidebar toggle (mobile)
  $('#sidebarToggle').on('click', function() {
    $('#sidebar').toggleClass('sidebar-open');
    $('#mainContent').toggleClass('sidebar-open');
  });

  // Active link highlighting
  $('.sidebar-nav .nav-link').each(function() {
    // Exact or partial match logic matching Jinja's generated structure
    if ($(this).attr('href') && currentPath.includes($(this).attr('href')) && $(this).attr('href') !== '#') {
      $(this).addClass('active');
      // Set page title from active link
      const title = $(this).text().trim();
      if(title && title !== 'Logout') {
          $('#pageTitle').text(title);
      }
    }
  });

  // Tooltip init
  $('[data-bs-toggle="tooltip"]').each(function() {
    new bootstrap.Tooltip(this);
  });

  // Global Logout Handlers
  $('#logoutBtn, #topLogoutBtn').on('click', function(e) {
    e.preventDefault();
    sessionStorage.removeItem('healthUser');
    window.location.href = '/logout';
  });

  // Update Notification Badge Globally
  updateGlobalNotifBadge();
});

function updateGlobalNotifBadge() {
  const data = getMockData();
  const unreadCount = data.notifications.filter(n => !n.read).length;
  $('#notifBadge').text(unreadCount);
  if (unreadCount > 0) {
    $('#topNotifDot').show();
  } else {
    $('#topNotifDot').hide();
  }
}
