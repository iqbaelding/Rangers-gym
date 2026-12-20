(function () {
    'use strict';
    var esc = Gym.esc;

    if (!Gym.requireRole('admin')) return;
    var mode = document.body.getAttribute('data-mode'); // 'create' | 'edit'
    var isEdit = mode === 'edit';

    var page = Gym.mountLayout({
        title: isEdit ? 'Edit Member Gym' : 'Tambah Member Gym',
        active: isEdit ? '' : 'create'
    });

    var member = null;
    if (isEdit) {
        member = Gym.members.find(Gym.getParams().get('id'));
        if (!member) {
            Gym.setFlash('error', 'Data member tidak ditemukan.');
            Gym.go('index.html');
            return;
        }
    }

    // create: paket default; edit: paket default + paket member ini, diurutkan
    var paketList = isEdit
        ? Gym.uniqueSorted(Gym.DEFAULT_PAKET.concat([member.paket_membership]))
        : Gym.DEFAULT_PAKET.slice();

    function field(id, label, type, value, errors, placeholder) {
        var err = errors[id];
        return '<div class="mb-3">' +
            '<label for="' + id + '" class="form-label">' + label + ' <span class="text-danger">*</span></label>' +
            '<input type="' + type + '" id="' + id + '" name="' + id + '" value="' + esc(value) + '" ' +
            'class="form-control' + (err ? ' is-invalid' : '') + '"' +
            (placeholder ? ' placeholder="' + esc(placeholder) + '"' : '') + '>' +
            (err ? '<div class="invalid-feedback">' + esc(err) + '</div>' : '') +
            '</div>';
    }

    function render(values, errors) {
        var paketOptions = paketList.map(function (p) {
            return '<option value="' + esc(p) + '"' + (values.paket_membership === p ? ' selected' : '') + '>' + esc(p) + '</option>';
        }).join('');
        var errPaket = errors.paket_membership;

        page.innerHTML =
            '<div class="row justify-content-center"><div class="col-12 col-lg-8">' +
            '<div class="card border-0 shadow-sm">' +
            '<div class="card-header bg-white py-3"><h5 class="fw-bold mb-0">' + (isEdit ? 'Edit Data Member Gym' : 'Registrasi Member Gym') + '</h5></div>' +
            '<div class="card-body"><form id="member-form" action="' + (isEdit ? 'member-edit.html' : 'member-create.html') + '" method="post">' +
            field('kode_member', 'Kode Member', 'text', values.kode_member, errors, isEdit ? '' : 'Contoh: MBR-001') +
            field('nama_member', 'Nama Member', 'text', values.nama_member, errors, isEdit ? '' : 'Contoh: Raka Pratama') +
            field('email', 'Email', 'email', values.email, errors, isEdit ? '' : 'Contoh: raka@gymmail.com') +
            '<div class="mb-4"><label for="paket_membership" class="form-label">Paket Membership <span class="text-danger">*</span></label>' +
            '<select id="paket_membership" name="paket_membership" class="form-select' + (errPaket ? ' is-invalid' : '') + '">' +
            '<option value="">-- Pilih Paket Membership --</option>' + paketOptions + '</select>' +
            (errPaket ? '<div class="invalid-feedback">' + esc(errPaket) + '</div>' : '') + '</div>' +
            '<div class="d-flex justify-content-end gap-2">' +
            '<a href="index.html" class="btn btn-secondary">' + (isEdit ? 'Batal' : 'Kembali') + '</a>' +
            '<button type="submit" class="btn btn-danger">' + (isEdit ? 'Perbarui Data' : 'Simpan Member') + '</button>' +
            '</div></form></div></div></div></div>';

        document.getElementById('member-form').addEventListener('submit', onSubmit);
    }

    function onSubmit(e) {
        e.preventDefault();
        var f = e.target;
        var raw = {
            kode_member: f.elements['kode_member'].value,
            nama_member: f.elements['nama_member'].value,
            email: f.elements['email'].value,
            paket_membership: f.elements['paket_membership'].value
        };

        // Normalisasi sama seperti controller: kode HURUF BESAR, email huruf kecil, trim
        var payload = {
            kode_member: raw.kode_member.trim().toUpperCase(),
            nama_member: raw.nama_member.trim(),
            email: raw.email.trim().toLowerCase(),
            paket_membership: raw.paket_membership.trim()
        };

        var selfId = isEdit ? member.id : null;
        var all = Gym.members.all();
        var errors = Gym.validate(payload, Gym.MEMBER_SPEC, function (fieldName, value) {
            return !all.some(function (m) {
                return m.id !== selfId && String(m[fieldName]).toLowerCase() === value.toLowerCase();
            });
        });

        if (Object.keys(errors).length) {
            render(raw, errors);
            Gym.flashNow('error', isEdit
                ? 'Gagal memperbarui data member. Periksa kembali form.'
                : 'Terdapat kesalahan pada input data member. Periksa kembali form.');
            return;
        }

        if (isEdit) {
            Gym.members.update(selfId, payload);
            Gym.setFlash('success', 'Data member gym berhasil diperbarui.');
        } else {
            Gym.members.insert(payload);
            Gym.setFlash('success', 'Data member gym berhasil ditambahkan.');
        }
        Gym.go('index.html');
    }

    render(isEdit
        ? { kode_member: member.kode_member, nama_member: member.nama_member, email: member.email, paket_membership: member.paket_membership }
        : { kode_member: '', nama_member: '', email: '', paket_membership: '' },
        {});
})();
