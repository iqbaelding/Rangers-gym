/*
 * app.js — pengganti backend CodeIgniter 4 + MySQL untuk versi statis.
 *
 * - "Database"  : localStorage browser (tabel member_gym, jadwal_trainer,
 *                 pembayaran_member, users_auth)
 * - "Session"   : localStorage (kunci gym_session)
 * - "Flashdata" : sessionStorage (pesan sekali tampil setelah pindah halaman)
 * - "Layout"    : Gym.mountLayout() = pengganti member/layout.php
 */
(function (global) {
    'use strict';

    /* ------------------------------------------------------------------ */
    /* Konstanta                                                           */
    /* ------------------------------------------------------------------ */
    var KEYS = {
        members: 'gym_member_gym',
        jadwal: 'gym_jadwal_trainer',
        pembayaran: 'gym_pembayaran_member',
        users: 'gym_users_auth',
        session: 'gym_session',
        flash: 'gym_flash',
        seeded: 'gym_seeded_v1'
    };

    var HARI_LIST = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    var STATUS_LIST = ['Aktif', 'Penuh', 'Libur'];
    var DEFAULT_PAKET = ['Monthly Basic', 'Monthly Pro', 'Quarterly Fitness', 'Annual VIP'];

    /* ------------------------------------------------------------------ */
    /* Helper umum                                                         */
    /* ------------------------------------------------------------------ */
    function esc(value) {
        return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c];
        });
    }

    function pad(n) { return n < 10 ? '0' + n : '' + n; }

    function nowStr() {
        var d = new Date();
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
            pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }

    function rupiah(n) {
        return 'Rp' + String(parseInt(n, 10) || 0).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    function uniqueSorted(list) {
        var out = [];
        list.forEach(function (x) { if (out.indexOf(x) === -1) out.push(x); });
        return out.sort();
    }

    function getParams() { return new URLSearchParams(window.location.search); }

    function go(url) { window.location.href = url; }

    /* ------------------------------------------------------------------ */
    /* Storage (dengan cadangan memori bila localStorage diblokir)         */
    /* ------------------------------------------------------------------ */
    var memory = {};

    function rawGet(store, key) {
        try { return window[store].getItem(key); } catch (e) { return memory[store + key] || null; }
    }
    function rawSet(store, key, val) {
        try { window[store].setItem(key, val); } catch (e) { memory[store + key] = val; }
    }
    function rawDel(store, key) {
        try { window[store].removeItem(key); } catch (e) { delete memory[store + key]; }
    }

    function readJSON(store, key, fallback) {
        var raw = rawGet(store, key);
        if (!raw) return fallback;
        try { return JSON.parse(raw); } catch (e) { return fallback; }
    }
    function writeJSON(store, key, val) { rawSet(store, key, JSON.stringify(val)); }

    /* ------------------------------------------------------------------ */
    /* Data contoh (seed)                                                  */
    /* Catatan: ini hanya data DEMO. Ganti sesuai kebutuhan.               */
    /* ------------------------------------------------------------------ */
    function seed() {
        if (rawGet('localStorage', KEYS.seeded)) return;
        var t = '2026-12-01 08:00:00';

        function m(id, kode, nama, email, paket) {
            return { id: id, kode_member: kode, nama_member: nama, email: email, paket_membership: paket, created_at: t, updated_at: t };
        }
        function j(id, kode, trainer, spes, hari, mulai, selesai, kuota, status) {
            return { id: id, kode_jadwal: kode, nama_trainer: trainer, spesialisasi: spes, hari: hari, jam_mulai: mulai, jam_selesai: selesai, kuota_member: kuota, status_jadwal: status, created_at: t, updated_at: t };
        }
        function p(id, inv, memberId, paket, nominal, bayar, berakhir) {
            return { id: id, kode_invoice: inv, member_id: memberId, paket_membership: paket, nominal: nominal, tanggal_bayar: bayar, tanggal_berakhir: berakhir, status_bayar: 'Lunas', created_at: t, updated_at: t };
        }

        writeJSON('localStorage', KEYS.members, [
            m(1, 'MBR-001', 'Ambarius', 'dimasukin@gymmail.com', 'Monthly Pro'),
            m(2, 'MBR-002', 'Andi Saputra', 'andi@gymmail.com', 'Monthly Basic'),
            m(3, 'MBR-003', 'Siti Nurhaliza', 'siti@gymmail.com', 'Quarterly Fitness'),
            m(4, 'MBR-004', 'Budi Santoso', 'budi@gymmail.com', 'Annual VIP'),
            m(5, 'MBR-005', 'Dewi Lestari', 'dewi@gymmail.com', 'Monthly Pro'),
            m(6, 'MBR-006', 'Fajar Ramadhan', 'fajar@gymmail.com', 'Monthly Basic')
        ]);

        writeJSON('localStorage', KEYS.jadwal, [
            j(1, 'JWL-001', 'Coach Fahmi Albobotoh', 'Boxing Pro & Muay Thai', 'Senin', '08:00:00', '09:30:00', 12, 'Aktif'),
            j(2, 'JWL-002', 'Coach Dimas', 'Yoga', 'Rabu', '16:00:00', '17:30:00', 15, 'Aktif'),
            j(3, 'JWL-003', 'Coach Dina', 'HIIT', 'Jumat', '18:00:00', '19:00:00', 10, 'Penuh'),
            j(4, 'JWL-004', 'Coach Fahmi Albobotoh', 'Muay Thai', 'Sabtu', '09:00:00', '10:30:00', 12, 'Libur')
        ]);

        writeJSON('localStorage', KEYS.pembayaran, [
            p(1, 'INV-20261201-001', 1, 'Monthly Pro', 400000, '2026-12-01', '2026-12-31'),
            p(2, 'INV-20261101-001', 1, 'Monthly Pro', 400000, '2026-11-01', '2026-11-30'),
            p(3, 'INV-20261205-002', 2, 'Monthly Basic', 250000, '2026-12-05', '2027-01-04'),
            p(4, 'INV-20261001-003', 3, 'Quarterly Fitness', 1100000, '2026-10-01', '2026-12-31'),
            p(5, 'INV-20260115-004', 4, 'Annual VIP', 3500000, '2026-01-15', '2027-01-14'),
            p(6, 'INV-20261210-005', 5, 'Monthly Pro', 400000, '2026-12-10', '2027-01-09')
        ]);

        // Akun demo (versi statis: password disimpan apa adanya, bukan hash)
        writeJSON('localStorage', KEYS.users, [
            { id: 1, member_id: null, nama: 'Admin Rangers', email: 'admin@rangersgym.com', password: 'admin123', role: 'admin' },
            { id: 2, member_id: 1, nama: 'Ambarius', email: 'dimasukin@gymmail.com', password: 'member123', role: 'member' },
            { id: 3, member_id: 3, nama: 'Siti Nurhaliza', email: 'siti@gymmail.com', password: 'member123', role: 'member' }
        ]);

        rawSet('localStorage', KEYS.seeded, '1');
    }

    function resetData() {
        Object.keys(KEYS).forEach(function (k) {
            rawDel('localStorage', KEYS[k]);
            rawDel('sessionStorage', KEYS[k]);
        });
        seed();
    }

    /* ------------------------------------------------------------------ */
    /* "Model" sederhana (pengganti Model CodeIgniter)                     */
    /* ------------------------------------------------------------------ */
    function Table(key) {
        this.key = key;
    }
    Table.prototype.all = function () { return readJSON('localStorage', this.key, []); };
    Table.prototype.find = function (id) {
        var n = Number(id);
        if (!isFinite(n) || id === null || id === '') return null;
        return this.all().filter(function (r) { return r.id === n; })[0] || null;
    };
    Table.prototype.insert = function (row) {
        var rows = this.all();
        var id = rows.reduce(function (mx, r) { return Math.max(mx, r.id); }, 0) + 1;
        var ts = nowStr();
        var rec = Object.assign({ id: id }, row, { created_at: ts, updated_at: ts });
        rows.push(rec);
        writeJSON('localStorage', this.key, rows);
        return rec;
    };
    Table.prototype.update = function (id, data) {
        var rows = this.all();
        var n = Number(id);
        rows = rows.map(function (r) {
            return r.id === n ? Object.assign({}, r, data, { id: n, updated_at: nowStr() }) : r;
        });
        writeJSON('localStorage', this.key, rows);
    };
    Table.prototype.remove = function (id) {
        var n = Number(id);
        writeJSON('localStorage', this.key, this.all().filter(function (r) { return r.id !== n; }));
    };

    var members = new Table(KEYS.members);
    var jadwal = new Table(KEYS.jadwal);
    var pembayaran = new Table(KEYS.pembayaran);
    var users = new Table(KEYS.users);

    // MemberModel::getFilteredMember
    members.filtered = function (search, paket) {
        var q = (search || '').toLowerCase();
        return this.all().filter(function (r) {
            var okSearch = !q || r.nama_member.toLowerCase().indexOf(q) !== -1 || r.kode_member.toLowerCase().indexOf(q) !== -1;
            var okPaket = !paket || r.paket_membership === paket;
            return okSearch && okPaket;
        }).sort(function (a, b) {
            return a.nama_member.localeCompare(b.nama_member, 'id', { sensitivity: 'base' });
        });
    };
    // MemberModel::getPaketList
    members.paketList = function () {
        return this.all().map(function (r) { return r.paket_membership; }).filter(Boolean);
    };

    // JadwalTrainerModel::getFilteredJadwal
    jadwal.filtered = function (search, hari) {
        var q = (search || '').toLowerCase();
        return this.all().filter(function (r) {
            var okSearch = !q ||
                r.nama_trainer.toLowerCase().indexOf(q) !== -1 ||
                r.kode_jadwal.toLowerCase().indexOf(q) !== -1 ||
                r.spesialisasi.toLowerCase().indexOf(q) !== -1;
            var okHari = !hari || r.hari === hari;
            return okSearch && okHari;
        }).sort(function (a, b) { return b.id - a.id; });
    };

    // PembayaranModel::getByMemberId
    pembayaran.byMember = function (memberId) {
        return this.all().filter(function (r) { return r.member_id === memberId; })
            .sort(function (a, b) { return a.tanggal_bayar < b.tanggal_bayar ? 1 : (a.tanggal_bayar > b.tanggal_bayar ? -1 : 0); });
    };

    /* ------------------------------------------------------------------ */
    /* Validasi (meniru rules & pesan di Model CodeIgniter)                */
    /* ------------------------------------------------------------------ */
    function checkRule(rule, param, value, ctx) {
        switch (rule) {
            case 'required': return String(value).trim() !== '';
            case 'alpha_dash': return /^[A-Za-z0-9_-]+$/.test(value);
            case 'min_length': return value.length >= Number(param);
            case 'max_length': return value.length <= Number(param);
            case 'valid_email': return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            case 'is_unique': return ctx.isUnique ? ctx.isUnique(ctx.field, value) : true;
            case 'in_list': return param.split(',').indexOf(value) !== -1;
            case 'integer': return /^-?\d+$/.test(value);
            case 'greater_than': return Number(value) > Number(param);
            case 'less_than_equal_to': return Number(value) <= Number(param);
        }
        return true;
    }

    // spec: { field: { label, rules: 'a|b[1]', messages: { rule: 'teks {field}' } } }
    function validate(data, spec, isUnique) {
        var errors = {};
        Object.keys(spec).forEach(function (field) {
            var def = spec[field];
            var value = String(data[field] === undefined || data[field] === null ? '' : data[field]);
            var rules = def.rules.split('|');
            for (var i = 0; i < rules.length; i++) {
                var mm = rules[i].match(/^(\w+)(?:\[(.*)\])?$/);
                var name = mm[1], param = mm[2] || '';
                if (!checkRule(name, param, value, { field: field, isUnique: isUnique })) {
                    var msg = (def.messages && def.messages[name]) || ('{field} tidak valid.');
                    errors[field] = msg.replace('{field}', def.label).replace('{param}', param);
                    break;
                }
            }
        });
        return errors;
    }

    var MEMBER_SPEC = {
        kode_member: {
            label: 'Kode Member',
            rules: 'required|alpha_dash|min_length[4]|max_length[25]|is_unique',
            messages: {
                required: '{field} wajib diisi.',
                alpha_dash: '{field} hanya boleh berisi huruf, angka, strip (-), atau underscore (_).',
                min_length: '{field} minimal 4 karakter.',
                max_length: '{field} maksimal 25 karakter.',
                is_unique: '{field} sudah terdaftar.'
            }
        },
        nama_member: {
            label: 'Nama Member',
            rules: 'required|min_length[3]|max_length[120]',
            messages: {
                required: '{field} wajib diisi.',
                min_length: '{field} minimal 3 karakter.',
                max_length: '{field} maksimal 120 karakter.'
            }
        },
        email: {
            label: 'Email',
            rules: 'required|valid_email|max_length[120]|is_unique',
            messages: {
                required: '{field} wajib diisi.',
                valid_email: 'Format {field} tidak valid.',
                max_length: '{field} maksimal 120 karakter.',
                is_unique: '{field} sudah digunakan member lain.'
            }
        },
        paket_membership: {
            label: 'Paket Membership',
            rules: 'required|max_length[100]',
            messages: {
                required: '{field} wajib dipilih.',
                max_length: '{field} maksimal 100 karakter.'
            }
        }
    };

    var JADWAL_SPEC = {
        kode_jadwal: {
            label: 'Kode Jadwal',
            rules: 'required|alpha_dash|min_length[4]|max_length[25]|is_unique',
            messages: {
                required: '{field} wajib diisi.',
                alpha_dash: '{field} hanya boleh berisi huruf, angka, strip (-), atau underscore (_).',
                min_length: '{field} minimal 4 karakter.',
                max_length: '{field} maksimal 25 karakter.',
                is_unique: '{field} sudah digunakan.'
            }
        },
        nama_trainer: {
            label: 'Nama Trainer',
            rules: 'required|min_length[3]|max_length[120]',
            messages: {
                required: '{field} wajib diisi.',
                min_length: '{field} minimal 3 karakter.',
                max_length: '{field} maksimal 120 karakter.'
            }
        },
        spesialisasi: {
            label: 'Spesialisasi',
            rules: 'required|min_length[2]|max_length[100]',
            messages: {
                required: '{field} wajib diisi.',
                min_length: '{field} minimal 2 karakter.',
                max_length: '{field} maksimal 100 karakter.'
            }
        },
        hari: {
            label: 'Hari',
            rules: 'required|in_list[' + HARI_LIST.join(',') + ']',
            messages: { required: '{field} wajib dipilih.', in_list: '{field} tidak valid.' }
        },
        jam_mulai: { label: 'Jam Mulai', rules: 'required', messages: { required: '{field} wajib diisi.' } },
        jam_selesai: { label: 'Jam Selesai', rules: 'required', messages: { required: '{field} wajib diisi.' } },
        kuota_member: {
            label: 'Kuota Member',
            rules: 'required|integer|greater_than[0]|less_than_equal_to[100]',
            messages: {
                required: '{field} wajib diisi.',
                integer: '{field} harus berupa angka bulat.',
                greater_than: '{field} minimal 1 member.',
                less_than_equal_to: '{field} maksimal 100 member.'
            }
        },
        status_jadwal: {
            label: 'Status Jadwal',
            rules: 'required|in_list[' + STATUS_LIST.join(',') + ']',
            messages: { required: '{field} wajib dipilih.', in_list: '{field} tidak valid.' }
        }
    };

    var LOGIN_SPEC = {
        email: {
            label: 'email',
            rules: 'required|valid_email',
            messages: {
                required: 'The {field} field is required.',
                valid_email: 'The {field} field must contain a valid email address.'
            }
        },
        password: {
            label: 'password',
            rules: 'required|min_length[4]',
            messages: {
                required: 'The {field} field is required.',
                min_length: 'The {field} field must be at least {param} characters in length.'
            }
        }
    };

    /* ------------------------------------------------------------------ */
    /* Session & flashdata                                                 */
    /* ------------------------------------------------------------------ */
    var session = {
        get: function () { return readJSON('localStorage', KEYS.session, null); },
        isLoggedIn: function () { var s = this.get(); return !!(s && s.is_logged_in); },
        set: function (data) { writeJSON('localStorage', KEYS.session, data); },
        destroy: function () { rawDel('localStorage', KEYS.session); }
    };

    function setFlash(type, message) {
        var f = readJSON('sessionStorage', KEYS.flash, {});
        f[type] = message;
        writeJSON('sessionStorage', KEYS.flash, f);
    }
    function takeFlash() {
        var f = readJSON('sessionStorage', KEYS.flash, {});
        rawDel('sessionStorage', KEYS.flash);
        return f;
    }

    function alertHtml(type, message) {
        if (!message) return '';
        var cls = type === 'success' ? 'alert-success' : 'alert-danger';
        var icon = type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill';
        return '<div class="alert ' + cls + ' alert-dismissible fade show shadow-sm" role="alert">' +
            '<i class="bi ' + icon + ' me-2"></i>' + esc(message) +
            '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button></div>';
    }

    // Tampilkan alert langsung di halaman ini (pengganti redirect()->back()->with(...))
    function flashNow(type, message) {
        var box = document.getElementById('flash');
        if (box) box.innerHTML = alertHtml(type, message);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Penjaga akses. Panggil di awal halaman, sebelum mountLayout().
    // Mengembalikan true jika boleh lanjut; jika tidak, otomatis mengarahkan ke halaman yang sesuai.
    function requireRole(role) {
        var s = session.get();
        if (!s || !s.is_logged_in) {
            setFlash('error', 'Silakan login terlebih dahulu.');
            go('login.html');
            return false;
        }
        if (s.role !== role) {
            setFlash('error', 'Anda tidak memiliki akses ke halaman tersebut.');
            go(s.role === 'admin' ? 'index.html' : 'portal-member.html');
            return false;
        }
        return true;
    }

    /* ------------------------------------------------------------------ */
    /* Layout (pengganti Views/member/layout.php)                          */
    /* ------------------------------------------------------------------ */
    function navLinks(active, withFilterPaket) {
        function cls(k) { return 'sidebar-link' + (active === k ? ' active' : ''); }
        var html =
            '<a href="index.html" class="' + cls('dashboard') + '"><i class="bi bi-speedometer2"></i><span>Dashboard Member</span></a>' +
            '<a href="member-create.html" class="' + cls('create') + '"><i class="bi bi-person-plus-fill"></i><span>Registrasi Member</span></a>';
        if (withFilterPaket) {
            html += '<a href="index.html?paket_membership=" class="sidebar-link"><i class="bi bi-award-fill"></i><span>Filter Paket</span></a>';
        }
        html += '<a href="jadwal-trainer.html" class="' + cls('jadwal') + '"><i class="bi bi-calendar-week-fill"></i><span>Jadwal Trainer</span></a>';
        return html;
    }

    function mountLayout(opts) {
        seed();
        document.title = opts.title || 'GymFit Member - Project Akhir';
        var root = document.getElementById('app-root');
        var active = opts.active || '';
        var sess = session.get();
        var isAdmin = !!(sess && sess.is_logged_in && sess.role === 'admin');

        root.innerHTML =
            '<header class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary-subtle sticky-top shadow-sm">' +
            '<div class="container-fluid px-3 px-lg-4">' +
            '<div class="d-flex align-items-center gap-2">' +
            '<button class="btn btn-outline-light d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileSidebar" aria-controls="mobileSidebar" aria-label="Buka Menu"><i class="bi bi-list fs-5"></i></button>' +
            '<a class="navbar-brand fw-bold d-flex align-items-center gap-2 m-0" href="index.html"><i class="bi bi-activity text-danger"></i><span>RANGER CAMP &amp; FITNESS</span></a>' +
            '</div>' +
            '<div class="d-flex align-items-center gap-2 text-white">' +
            '<span class="badge text-bg-danger d-none d-sm-inline-block px-3 py-2">Project Akhir Mata Kuliah</span>' +
            '<span class="small text-secondary d-none d-md-inline">Member Database</span>' +
            (isAdmin ? '<button type="button" id="btn-logout-admin" class="btn btn-outline-light btn-sm ms-2"><i class="bi bi-box-arrow-right me-1"></i>Logout</button>' : '') +
            '</div></div></header>' +

            '<div class="app-wrapper">' +
            '<aside class="sidebar-desktop p-3 d-flex flex-column justify-content-between">' +
            '<div><div class="text-uppercase small fw-bold text-secondary px-2 mb-2">Navigasi Gym</div>' +
            '<nav class="d-flex flex-column gap-1">' + navLinks(active, true) + '</nav></div>' +
            '<div class="p-3 rounded-3 bg-black bg-opacity-50 border border-secondary mt-4">' +
            '<div class="small fw-semibold text-white mb-1">Fitur Sistem</div>' +
            '<div class="small text-secondary">CRUD Member, Cari Nama/Kode, Filter Paket, Validasi &amp; Alert.</div></div>' +
            '</aside>' +

            '<div class="offcanvas offcanvas-start bg-dark text-light" tabindex="-1" id="mobileSidebar" aria-labelledby="mobileSidebarLabel" style="width: 260px;">' +
            '<div class="offcanvas-header border-bottom border-secondary">' +
            '<h6 class="offcanvas-title fw-bold" id="mobileSidebarLabel"><i class="bi bi-activity text-danger me-2"></i>RANGER CAMP &amp; FITNESS</h6>' +
            '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Tutup"></button></div>' +
            '<div class="offcanvas-body d-flex flex-column justify-content-between">' +
            '<nav class="d-flex flex-column gap-1">' + navLinks(active, false) + '</nav>' +
            '<div class="small text-secondary border-top border-secondary pt-3">Project Akhir Mata Kuliah • HTML, CSS &amp; JS</div>' +
            '</div></div>' +

            '<div class="main-content">' +
            '<main class="content-body container-fluid px-3 px-lg-4 py-4">' +
            '<div id="flash"></div><div id="page"></div></main>' +
            '<footer class="bg-white border-top py-3 px-3 px-lg-4 mt-auto">' +
            '<div class="container-fluid d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small text-muted">' +
            '<div><strong>Project Akhir Mata Kuliah</strong> — Sistem Manajemen Database Member Gym</div>' +
            '<div>HTML • CSS • JavaScript • ' + new Date().getFullYear() + '</div>' +
            '</div></footer></div></div>';

        var f = takeFlash();
        document.getElementById('flash').innerHTML = alertHtml('success', f.success) + alertHtml('error', f.error);

        var btnLogout = document.getElementById('btn-logout-admin');
        if (btnLogout) btnLogout.addEventListener('click', logout);

        return document.getElementById('page');
    }

    /* ------------------------------------------------------------------ */
    /* Auth                                                                */
    /* ------------------------------------------------------------------ */
    function attemptLogin(emailRaw, passwordRaw) {
        var email = String(emailRaw || '').trim().toLowerCase();
        var password = String(passwordRaw || '');

        var errors = validate({ email: email, password: password }, LOGIN_SPEC);
        if (Object.keys(errors).length) {
            return { ok: false, errors: errors, error: 'Email atau password belum valid.' };
        }

        var user = users.all().filter(function (u) { return u.email === email; })[0];
        if (!user || user.password !== password) {
            return { ok: false, errors: {}, error: 'Email atau password salah.' };
        }

        session.set({
            is_logged_in: true,
            user_id: user.id,
            member_id: user.member_id,
            user_nama: user.nama,
            user_email: user.email,
            role: user.role
        });

        setFlash('success', (user.role === 'admin' ? 'Selamat datang kembali, ' : 'Selamat datang, ') + user.nama + '.');
        return { ok: true, redirect: user.role === 'admin' ? 'index.html' : 'portal-member.html' };
    }

    function logout() {
        session.destroy();
        setFlash('success', 'Anda telah keluar dari sistem.');
        go('login.html');
    }

    /* ------------------------------------------------------------------ */
    /* Ekspor                                                              */
    /* ------------------------------------------------------------------ */
    global.Gym = {
        HARI_LIST: HARI_LIST,
        STATUS_LIST: STATUS_LIST,
        DEFAULT_PAKET: DEFAULT_PAKET,
        esc: esc,
        rupiah: rupiah,
        uniqueSorted: uniqueSorted,
        getParams: getParams,
        go: go,
        seed: seed,
        resetData: resetData,
        members: members,
        jadwal: jadwal,
        pembayaran: pembayaran,
        users: users,
        session: session,
        setFlash: setFlash,
        takeFlash: takeFlash,
        alertHtml: alertHtml,
        flashNow: flashNow,
        mountLayout: mountLayout,
        requireRole: requireRole,
        validate: validate,
        MEMBER_SPEC: MEMBER_SPEC,
        JADWAL_SPEC: JADWAL_SPEC,
        attemptLogin: attemptLogin,
        logout: logout
    };
})(window);
