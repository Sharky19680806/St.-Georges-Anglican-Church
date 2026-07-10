document.addEventListener('DOMContentLoaded', function () {
  var calendarContainer = document.getElementById('calendar-container');
  var bookingForm = document.getElementById('booking-form');
  var selectedDateDisplay = document.getElementById('selected-date-display');
  var guestCountInput = document.getElementById('guest-count');
  var guestWarning = document.getElementById('guest-warning');
  var serviceType = document.getElementById('service-type');
  var totalPriceDisplay = document.getElementById('total-price');

  if (!calendarContainer || !bookingForm) return;

  // Time fields
  var churchStartTime = document.getElementById('church-start-time');
  var churchEndTime = document.getElementById('church-end-time');
  var hallStartTime = document.getElementById('hall-start-time');
  var hallEndTime = document.getElementById('hall-end-time');

  // Time sections
  var churchTimeSection = document.getElementById('church-time-section');
  var churchEndTimeSection = document.getElementById('church-end-time-section');
  var hallTimeSection = document.getElementById('hall-time-section');
  var hallEndTimeSection = document.getElementById('hall-end-time-section');

  // Sample booked dates (in a real deployment this would come from a database)
  var bookedDates = [
    '2026-07-13',
    '2026-07-20',
    '2026-07-27',
    '2026-08-03'
  ];

  var monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  function generateCalendar() {
    var today = new Date();
    var currentMonth = today.getMonth();
    var currentYear = today.getFullYear();

    var firstDay = new Date(currentYear, currentMonth, 1);
    var lastDay = new Date(currentYear, currentMonth + 1, 0);

    var html = '<table class="calendar">';
    html += '<caption>' + monthNames[currentMonth] + ' ' + currentYear + '</caption>';
    html += '<thead><tr>';
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(function (day) {
      html += '<th scope="col">' + day + '</th>';
    });
    html += '</tr></thead><tbody><tr>';

    for (var i = 0; i < firstDay.getDay(); i++) {
      html += '<td class="unavailable">&nbsp;</td>';
    }

    for (var day = 1; day <= lastDay.getDate(); day++) {
      var date = new Date(currentYear, currentMonth, day);
      var dateString = date.toISOString().split('T')[0];

      if (date.getDay() === 0) {
        html += '<td class="unavailable">' + day + '</td>';
      } else if (date < new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
        html += '<td class="unavailable">' + day + '</td>';
      } else if (bookedDates.indexOf(dateString) !== -1) {
        html += '<td class="booked" title="Booked">' + day + '</td>';
      } else {
        html += '<td class="available" data-date="' + dateString + '" tabindex="0" role="button" ' +
          'aria-label="Select ' + dateString + '">' + day + '</td>';
      }

      if (date.getDay() === 6 && day !== lastDay.getDate()) {
        html += '</tr><tr>';
      }
    }

    var lastDayOfWeek = lastDay.getDay();
    if (lastDayOfWeek < 6) {
      for (var j = lastDayOfWeek + 1; j <= 6; j++) {
        html += '<td class="unavailable">&nbsp;</td>';
      }
    }

    html += '</tr></tbody></table>';
    calendarContainer.innerHTML = html;

    calendarContainer.querySelectorAll('td.available').forEach(function (cell) {
      cell.addEventListener('click', function () {
        selectDate(cell.getAttribute('data-date'), cell);
      });
      cell.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectDate(cell.getAttribute('data-date'), cell);
        }
      });
    });
  }

  function selectDate(dateString, cell) {
    calendarContainer.querySelectorAll('td.selected').forEach(function (el) {
      el.classList.remove('selected');
    });
    if (cell) cell.classList.add('selected');

    var displayDate = new Date(dateString + 'T00:00:00').toLocaleDateString('en-ZA', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    selectedDateDisplay.textContent = 'Selected date: ' + displayDate;
    bookingForm.style.display = 'block';
    bookingForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function updatePrice() {
    var service = serviceType.value;
    var price = 0;

    var sections = [
      [churchTimeSection, churchStartTime, false],
      [churchEndTimeSection, churchEndTime, false],
      [hallTimeSection, hallStartTime, false],
      [hallEndTimeSection, hallEndTime, false]
    ];

    if (service === 'church') {
      price = 3500;
      sections[0][2] = true; sections[1][2] = true;
    } else if (service === 'hall') {
      price = 4500;
      sections[2][2] = true; sections[3][2] = true;
    } else if (service === 'combo') {
      price = 7500;
      sections[0][2] = true; sections[1][2] = true; sections[2][2] = true; sections[3][2] = true;
    }

    sections.forEach(function (entry) {
      var section = entry[0], field = entry[1], show = entry[2];
      section.style.display = show ? 'block' : 'none';
      field.required = show;
    });

    totalPriceDisplay.textContent = 'R' + price.toLocaleString();
  }

  function validateGuestCount() {
    var service = serviceType.value;
    var guestCount = parseInt(guestCountInput.value, 10) || 0;

    if (service === 'church' && guestCount > 130) {
      guestWarning.style.display = 'block';
      guestWarning.textContent = 'Note: the church seats 80 inside with 50 overflow (130 maximum).';
    } else if (service === 'hall' && guestCount > 100) {
      guestWarning.style.display = 'block';
      guestWarning.textContent = 'Note: the hall seats 100 guests maximum.';
    } else if (service === 'combo' && guestCount > 130) {
      guestWarning.style.display = 'block';
      guestWarning.textContent = 'Note: church seating is 80 inside + 50 overflow; the hall seats 100 (130 maximum overall).';
    } else {
      guestWarning.style.display = 'none';
    }
  }

  serviceType.addEventListener('change', function () {
    updatePrice();
    validateGuestCount();
  });

  guestCountInput.addEventListener('input', validateGuestCount);

  churchTimeSection.style.display = 'none';
  churchEndTimeSection.style.display = 'none';
  hallTimeSection.style.display = 'none';
  hallEndTimeSection.style.display = 'none';

  var detailsForm = document.getElementById('booking-details');
  detailsForm.addEventListener('submit', function (e) {
    e.preventDefault();

    if (serviceType.value === 'combo') {
      var churchEnd = churchEndTime.value;
      var hallStart = hallStartTime.value;

      if (churchEnd && hallStart && churchEnd > hallStart) {
        alert('For combo bookings, the church end time should be before or at the same time as the hall start time.');
        return;
      }
    }

    alert('Thank you for your booking request! We will contact you within 2 business days to confirm your booking and arrange payment of the R3000 deposit.');

    detailsForm.reset();
    bookingForm.style.display = 'none';
    updatePrice();

    setTimeout(function () {
      location.reload();
    }, 2000);
  });

  generateCalendar();
});
