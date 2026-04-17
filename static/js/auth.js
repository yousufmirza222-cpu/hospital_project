$(document).ready(function() {

  // =====================
  // AUTO-FILL DEMO CREDENTIALS
  // =====================
  $('.demo-btn').on('click', function(e) {
    e.preventDefault();
    $('#email').val($(this).data('email'));
    $('#password').val($(this).data('pass'));
  });

  // =====================
  // LOGIN HANDLER
  // =====================
  $('#loginForm').on('submit', function(e) {
    e.preventDefault();
    $('.form-control').removeClass('is-invalid');

    const email = $('#email').val().trim();
    const password = $('#password').val().trim();
    let valid = true;

    if (!email) { $('#email').addClass('is-invalid'); valid = false; }
    if (!password || password.length < 6) { $('#password').addClass('is-invalid'); valid = false; }
    if (!valid) return;

    const $btn = $('#loginBtn');
    $btn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm me-2"></span>Signing in...');

    // Send to Flask instead of mock data
    $.ajax({
      url: '/login',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({ email: email, password: password }),
      success: function(response) {
        if (response.success) {
          sessionStorage.setItem('healthUser', JSON.stringify(response.user));
          window.location.href = response.redirect;
        } else {
          $btn.prop('disabled', false).html('Sign In');
          $('#password').addClass('is-invalid')
            .siblings('.invalid-feedback')
            .text(response.message);
        }
      },
      error: function() {
        $btn.prop('disabled', false).html('Sign In');
        alert('Server error. Please try again.');
      }
    });
  });

  // =====================
  // REGISTRATION WIZARD
  // =====================
  let currentStep = 1;

  $('.next-step').on('click', function() {
    if (currentStep === 1) {
      if (!$('#regName').val()) { $('#regName').addClass('is-invalid'); return; }
      if (!$('#regDob').val()) { $('#regDob').addClass('is-invalid'); return; }
    } else if (currentStep === 2) {
      if (!$('#regEmail').val() || !$('#regEmail').val().includes('@')) { $('#regEmail').addClass('is-invalid'); return; }
      if ($('#regUsername').val().length < 3) { $('#regUsername').addClass('is-invalid'); return; }
      if ($('#regPassword').val().length < 6) { $('#regPassword').addClass('is-invalid'); return; }
      if ($('#regPassword').val() !== $('#regConfirmPassword').val()) { $('#regConfirmPassword').addClass('is-invalid'); return; }
    }

    $('.form-control').removeClass('is-invalid');
    goToStep(currentStep + 1);
  });

  $('.prev-step').on('click', function() {
    goToStep(currentStep - 1);
  });

  function goToStep(step) {
    $('.step-pane').addClass('d-none');
    $('#step' + step).removeClass('d-none');

    $('.wizard-step').removeClass('active completed');
    for (let i = 1; i < step; i++) {
      $(`.wizard-step[data-step="${i}"]`).addClass('completed');
    }
    $(`.wizard-step[data-step="${step}"]`).addClass('active');

    currentStep = step;
  }

  // =====================
  // DOB TO AGE CALCULATOR
  // =====================
  $('#regDob').on('change', function() {
    const dob = new Date($(this).val());
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    if (today.getMonth() < dob.getMonth() ||
       (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate())) {
      age--;
    }
    $('#regAge').val(age);
  });

  // =====================
  // PASSWORD STRENGTH
  // =====================
  $('#regPassword').on('keyup', function() {
    const val = $(this).val();
    let strength = 0;
    if (val.length >= 6) strength += 25;
    if (val.length >= 8) strength += 25;
    if (/[A-Z]/.test(val)) strength += 25;
    if (/[0-9]/.test(val)) strength += 25;

    const $bar = $('#passStrengthBar');
    $bar.css('width', strength + '%');

    if (strength <= 25) { $bar.removeClass().addClass('progress-bar bg-danger'); $('#passStrengthText').text('Weak'); }
    else if (strength <= 50) { $bar.removeClass().addClass('progress-bar bg-warning'); $('#passStrengthText').text('Fair'); }
    else if (strength <= 75) { $bar.removeClass().addClass('progress-bar bg-info'); $('#passStrengthText').text('Good'); }
    else { $bar.removeClass().addClass('progress-bar bg-success'); $('#passStrengthText').text('Strong'); }
  });

  // =====================
  // ROLE SELECTION
  // =====================
  $('.role-card').on('click', function() {
    $('.role-card').removeClass('selected');
    $(this).addClass('selected');

    if ($(this).data('role') === 'doctor') {
      $('#doctorFields').removeClass('d-none');
    } else {
      $('#doctorFields').addClass('d-none');
    }
  });

  // =====================
  // REGISTER SUBMIT — NOW SENDS TO FLASK
  // =====================
  $('#registerForm').on('submit', function(e) {
    e.preventDefault();

    const role = $('.role-card.selected').data('role');
    const $btn = $('#registerBtn');

    $btn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm me-2"></span>Registering...');

    const userData = {
      name: $('#regName').val(),
      email: $('#regEmail').val(),
      password: $('#regPassword').val(),
      role: role,
      dob: $('#regDob').val(),
      age: $('#regAge').val(),
      gender: $('input[name="regGender"]:checked').val(),
      specialty: $('#regSpecialty').val() || 'General'
    };

    // Send to Flask
    $.ajax({
      url: '/register',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify(userData),
      success: function(response) {
        if (response.success) {
          alert('Registration successful! Please login.');
          window.location.href = '/login';
        } else {
          $btn.prop('disabled', false).html('Complete Registration');
          alert(response.message);
        }
      },
      error: function() {
        $btn.prop('disabled', false).html('Complete Registration');
        alert('Server error. Please try again.');
      }
    });
  });

});