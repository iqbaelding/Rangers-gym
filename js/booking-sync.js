(function (window) {
  'use strict';

  const STORAGE_KEY = 'alboxing_bookings_v1';

  function readAll() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeAll(items) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {}
  }

  function getActiveUserEmail() {
    const keys = ['alboxing_active_user', 'alboxing_user', 'currentUser', 'loggedInUser'];
    for (const k of keys) {
      try {
        const raw = window.localStorage.getItem(k);
        if (!raw) continue;
        if (raw.includes('@')) return raw.trim().toLowerCase();
        const obj = JSON.parse(raw);
        if (obj && typeof obj.email === 'string') return obj.email.trim().toLowerCase();
      } catch (_) {}
    }
    return 'guest';
  }

  function addBooking(classItem) {
    const bookings = readAll();
    const email = getActiveUserEmail();
    const id = classItem.id || `${classItem.title || 'kelas'}-${classItem.day || ''}-${classItem.time || ''}`;

    const exists = bookings.some((b) => b.id === id && b.userEmail === email && b.status !== 'cancelled');
    if (exists) return { ok: false, reason: 'duplicate' };

    const record = {
      id,
      userEmail: email,
      title: classItem.title || 'Kelas Boxing',
      coach: classItem.coach || '-',
      day: classItem.day || '-',
      time: classItem.time || '-',
      ring: classItem.ring || 'Ring Utama',
      category: classItem.category || 'Boxing',
      status: 'confirmed',
      bookedAt: new Date().toISOString()
    };

    bookings.unshift(record);
    writeAll(bookings);
    return { ok: true, booking: record };
  }

  function cancelBooking(id) {
    const email = getActiveUserEmail();
    const bookings = readAll().map((b) => {
      if (b.id === id && (b.userEmail === email || email === 'guest')) {
        return Object.assign({}, b, { status: 'cancelled' });
      }
      return b;
    });
    writeAll(bookings);
  }

  function getMyBookings(includeCancelled) {
    const email = getActiveUserEmail();
    return readAll().filter((b) => {
      const matchUser = b.userEmail === email || email === 'guest';
      const matchStatus = includeCancelled ? true : b.status !== 'cancelled';
      return matchUser && matchStatus;
    });
  }

  window.AlboxingBookingSync = {
    STORAGE_KEY,
    addBooking,
    cancelBooking,
    getMyBookings,
    getActiveUserEmail
  };
})(window);
