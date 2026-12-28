(function () {
    'use strict';

    if (!window.Gym) return;

    // Reset data contoh lewat URL: login.html?reset=1
    if (Gym.getParams && Gym.getParams().get('reset') === '1') {
        if (typeof Gym.resetData === 'function') Gym.resetData();
        if (typeof Gym.setFlash === 'function') {
            Gym.setFlash('success', 'Data contoh telah dikembalikan ke kondisi awal.');
        }
        Gym.go('login.html');
        return;
    }

    if (typeof Gym.seed === 'function') Gym.seed();

    // Sudah login -> arahkan sesuai role (admin ke jadwal-trainer.html)
    var sess = Gym.session && Gym.session.get ? Gym.session.get() : null;
    if (sess && sess.is_logged_in) {
        Gym.go(sess.role === 'admin' ? 'jadwal-trainer.html' : 'portal-member.html');
        return;
    }

    var alerts = document.getElementById('alerts');
    var form = document.getElementById('login-form');
    var emailEl = document.getElementById('email');
    var passEl = document.getElementById('password');

    function showAlerts(flash) {
        if (!alerts || !flash) return;
        alerts.innerHTML = '';
        if (flash.error) {
            alerts.insertAdjacentHTML('beforeend', '<div class="alert alert-danger py-2 small">' + Gym.esc(flash.error) + '</div>');
        }
        if (flash.success) {
            alerts.insertAdjacentHTML('beforeend', '<div class="alert alert-success py-2 small">' + Gym.esc(flash.success) + '</div>');
        }
    }

    function setFieldError(input, errEl, message) {
        if (!input || !errEl) return;
        if (message) {
            input.classList.add('is-invalid');
            errEl.textContent = message;
        } else {
            input.classList.remove('is-invalid');
            errEl.textContent = '';
        }
    }

    if (typeof Gym.takeFlash === 'function') {
        showAlerts(Gym.takeFlash());
    }

    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        var result = Gym.attemptLogin(emailEl.value, passEl.value);

        if (result.ok) {
            var target = (result.user && result.user.role === 'admin')
                ? 'jadwal-trainer.html'
                : (result.redirect || 'portal-member.html');
            Gym.go(target);
            return;
        }

        setFieldError(emailEl, document.getElementById('err-email'), result.errors && result.errors.email);
        setFieldError(passEl, document.getElementById('err-password'), result.errors && result.errors.password);
        showAlerts({ error: result.error });
    });
})();
