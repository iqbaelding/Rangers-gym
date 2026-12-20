(function () {
    'use strict';

    // Tambahan untuk versi statis: buka login.html?reset=1 untuk mengembalikan data contoh.
    if (Gym.getParams().get('reset') === '1') {
        Gym.resetData();
        Gym.setFlash('success', 'Data contoh telah dikembalikan ke kondisi awal.');
        Gym.go('login.html');
        return;
    }

    Gym.seed();

    // Sudah login -> langsung ke halaman sesuai role
    var sess = Gym.session.get();
    if (sess && sess.is_logged_in) {
        Gym.go(sess.role === 'admin' ? 'index.html' : 'portal-member.html');
        return;
    }

    var alerts = document.getElementById('alerts');
    var form = document.getElementById('login-form');
    var emailEl = document.getElementById('email');
    var passEl = document.getElementById('password');

    function showAlerts(flash) {
        alerts.innerHTML = '';
        if (flash.error) {
            alerts.insertAdjacentHTML('beforeend', '<div class="alert alert-danger py-2 small">' + Gym.esc(flash.error) + '</div>');
        }
        if (flash.success) {
            alerts.insertAdjacentHTML('beforeend', '<div class="alert alert-success py-2 small">' + Gym.esc(flash.success) + '</div>');
        }
    }

    function setFieldError(input, errEl, message) {
        if (message) {
            input.classList.add('is-invalid');
            errEl.textContent = message;
        } else {
            input.classList.remove('is-invalid');
            errEl.textContent = '';
        }
    }

    // Pesan dari halaman lain (mis. setelah logout)
    showAlerts(Gym.takeFlash());

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        var result = Gym.attemptLogin(emailEl.value, passEl.value);

        if (result.ok) {
            Gym.go(result.redirect);
            return;
        }

        setFieldError(emailEl, document.getElementById('err-email'), result.errors.email);
        setFieldError(passEl, document.getElementById('err-password'), result.errors.password);
        showAlerts({ error: result.error });
    });
})();
