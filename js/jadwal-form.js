(function () {
    'use strict';
    var esc = Gym.esc;

    if (!Gym.requireRole('admin')) return;
    var isEdit = document.body.getAttribute('data-mode') === 'edit';

    var page = Gym.mountLayout({
        title: isEdit ? 'Edit Jadwal Trainer' : 'Tambah Jadwal Trainer',
        active: 'jadwal'
    });

    var jadwal = null;
    if (isEdit) {
        jadwal = Gym.jadwal.find(Gym.getParams().get('id'));
        if (!jadwal) {
            Gym.setFlash('error', 'Data jadwal trainer tidak ditemukan.');
            Gym.go('jadwal-trainer.html');
            return;
        }
    }

    function text(id, label, value, errors, placeholder) {
        var err = errors[id];
        return '<div class="col-12 col-md-6"><label for="' + id + '" class="form-label">' + label + ' <span class="text-danger">*</span></label>' +
            '<input type="text" id="' + id + '" name="' + id + '" value="' + esc(value) + '" class="form-control' + (err ? ' is-invalid' : '') + '"' +
            (placeholder ? ' placeholder="' + esc(placeholder) + '"' : '') + '>' +
            (err ? '<div class="invalid-feedback">' + esc(err) + '</div>' : '') + '</div>';
    }

    function render(v, errors) {
        var statusOptions = Gym.STATUS_LIST.map(function (s) {
            return '<option value="' + esc(s) + '"' + (v.status_jadwal === s ? ' selected' : '') + '>' + esc(s) + '</option>';
        }).join('');
        var hariOptions = Gym.HARI_LIST.map(function (h) {
            return '<option value="' + esc(h) + '"' + (v.hari === h ? ' selected' : '') + '>' + esc(h) + '</option>';
        }).join('');

        function fb(id) { return errors[id] ? '<div class="invalid-feedback">' + esc(errors[id]) + '</div>' : ''; }
        function inv(id) { return errors[id] ? ' is-invalid' : ''; }

        page.innerHTML =
            '<div class="row justify-content-center"><div class="col-12 col-lg-8"><div class="card border-0 shadow-sm">' +
            '<div class="card-header bg-white py-3"><h5 class="fw-bold mb-0">' + (isEdit ? 'Edit Jadwal Trainer' : 'Tambah Jadwal Trainer') + '</h5></div>' +
            '<div class="card-body"><form id="jadwal-form" action="' + (isEdit ? 'jadwal-edit.html' : 'jadwal-create.html') + '" method="post">' +

            '<div class="row g-3 mb-3">' +
            text('kode_jadwal', 'Kode Jadwal', v.kode_jadwal, errors, isEdit ? '' : 'Contoh: JWL-004') +
            '<div class="col-12 col-md-6"><label for="status_jadwal" class="form-label">Status Jadwal <span class="text-danger">*</span></label>' +
            '<select id="status_jadwal" name="status_jadwal" class="form-select' + inv('status_jadwal') + '">' + statusOptions + '</select>' + fb('status_jadwal') + '</div></div>' +

            '<div class="row g-3 mb-3">' +
            text('nama_trainer', 'Nama Trainer', v.nama_trainer, errors, isEdit ? '' : 'Contoh: Coach Kevin') +
            text('spesialisasi', 'Spesialisasi', v.spesialisasi, errors, isEdit ? '' : 'Contoh: Strength Training') + '</div>' +

            '<div class="row g-3 mb-4">' +
            '<div class="col-12 col-md-3"><label for="hari" class="form-label">Hari <span class="text-danger">*</span></label>' +
            '<select id="hari" name="hari" class="form-select' + inv('hari') + '">' + (isEdit ? '' : '<option value="">-- Pilih Hari --</option>') + hariOptions + '</select>' + fb('hari') + '</div>' +
            '<div class="col-6 col-md-3"><label for="jam_mulai" class="form-label">Jam Mulai <span class="text-danger">*</span></label>' +
            '<input type="time" id="jam_mulai" name="jam_mulai" value="' + esc(v.jam_mulai) + '" class="form-control' + inv('jam_mulai') + '">' + fb('jam_mulai') + '</div>' +
            '<div class="col-6 col-md-3"><label for="jam_selesai" class="form-label">Jam Selesai <span class="text-danger">*</span></label>' +
            '<input type="time" id="jam_selesai" name="jam_selesai" value="' + esc(v.jam_selesai) + '" class="form-control' + inv('jam_selesai') + '">' + fb('jam_selesai') + '</div>' +
            '<div class="col-12 col-md-3"><label for="kuota_member" class="form-label">Kuota <span class="text-danger">*</span></label>' +
            '<input type="number" id="kuota_member" name="kuota_member" value="' + esc(v.kuota_member) + '" min="1" max="100" class="form-control' + inv('kuota_member') + '">' + fb('kuota_member') + '</div></div>' +

            '<div class="d-flex justify-content-end gap-2">' +
            '<a href="jadwal-trainer.html" class="btn btn-secondary">' + (isEdit ? 'Batal' : 'Kembali') + '</a>' +
            '<button type="submit" class="btn btn-danger">' + (isEdit ? 'Perbarui Jadwal' : 'Simpan Jadwal') + '</button></div>' +
            '</form></div></div></div></div>';

        document.getElementById('jadwal-form').addEventListener('submit', onSubmit);
    }

    function onSubmit(e) {
        e.preventDefault();
        var f = e.target;
        var raw = {
            kode_jadwal: f.elements['kode_jadwal'].value,
            nama_trainer: f.elements['nama_trainer'].value,
            spesialisasi: f.elements['spesialisasi'].value,
            hari: f.elements['hari'].value,
            jam_mulai: f.elements['jam_mulai'].value,
            jam_selesai: f.elements['jam_selesai'].value,
            kuota_member: f.elements['kuota_member'].value,
            status_jadwal: f.elements['status_jadwal'].value
        };

        var payload = {
            kode_jadwal: raw.kode_jadwal.trim().toUpperCase(),
            nama_trainer: raw.nama_trainer.trim(),
            spesialisasi: raw.spesialisasi.trim(),
            hari: raw.hari.trim(),
            jam_mulai: raw.jam_mulai.trim(),
            jam_selesai: raw.jam_selesai.trim(),
            kuota_member: parseInt(raw.kuota_member, 10) || 0,
            status_jadwal: raw.status_jadwal.trim()
        };

        // Cek rentang jam dulu (sama seperti controller)
        if (payload.jam_selesai <= payload.jam_mulai) {
            render(raw, { jam_selesai: 'Jam Selesai harus lebih akhir dari Jam Mulai.' });
            Gym.flashNow('error', 'Periksa kembali rentang jam latihan.');
            return;
        }

        var selfId = isEdit ? jadwal.id : null;
        var all = Gym.jadwal.all();
        var errors = Gym.validate(payload, Gym.JADWAL_SPEC, function (fieldName, value) {
            return !all.some(function (j) { return j.id !== selfId && String(j[fieldName]).toLowerCase() === value.toLowerCase(); });
        });

        if (Object.keys(errors).length) {
            render(raw, errors);
            Gym.flashNow('error', isEdit ? 'Gagal memperbarui jadwal trainer.' : 'Terdapat kesalahan pada input jadwal trainer.');
            return;
        }

        // Simpan jam dengan format HH:MM:SS seperti kolom TIME di MySQL
        payload.jam_mulai += ':00';
        payload.jam_selesai += ':00';

        if (isEdit) {
            Gym.jadwal.update(selfId, payload);
            Gym.setFlash('success', 'Jadwal trainer berhasil diperbarui.');
        } else {
            Gym.jadwal.insert(payload);
            Gym.setFlash('success', 'Jadwal trainer berhasil ditambahkan.');
        }
        Gym.go('jadwal-trainer.html');
    }

    render(isEdit
        ? {
            kode_jadwal: jadwal.kode_jadwal, nama_trainer: jadwal.nama_trainer, spesialisasi: jadwal.spesialisasi,
            hari: jadwal.hari, jam_mulai: jadwal.jam_mulai.substring(0, 5), jam_selesai: jadwal.jam_selesai.substring(0, 5),
            kuota_member: jadwal.kuota_member, status_jadwal: jadwal.status_jadwal
        }
        : {
            kode_jadwal: '', nama_trainer: '', spesialisasi: '', hari: '', jam_mulai: '', jam_selesai: '',
            kuota_member: 10, status_jadwal: 'Aktif'
        },
        {});
})();
