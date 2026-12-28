(function () {
    'use strict';
    var esc = Gym.esc;

    if (!Gym.requireRole('admin')) return;

    var page = Gym.mountLayout({ title: 'Jadwal Trainer Gym', active: 'jadwal' });

    var params = Gym.getParams();
    var search = (params.get('search') || '').trim();
    var selectedHari = (params.get('hari') || '').trim();
    var list = Gym.jadwal.filtered(search, selectedHari);

    var hariOptions = Gym.HARI_LIST.map(function (h) {
        return '<option value="' + esc(h) + '"' + (selectedHari === h ? ' selected' : '') + '>' + esc(h) + '</option>';
    }).join('');

    var rows = list.length ? list.map(function (j) {
        var badge = j.status_jadwal === 'Aktif' ? 'text-bg-success' : (j.status_jadwal === 'Penuh' ? 'text-bg-warning' : 'text-bg-secondary');
        return '<tr>' +
            '<td class="ps-3"><span class="badge text-bg-dark">' + esc(j.kode_jadwal) + '</span></td>' +
            '<td class="fw-semibold">' + esc(j.nama_trainer) + '</td>' +
            '<td>' + esc(j.spesialisasi) + '</td>' +
            '<td>' + esc(j.hari) + ', <span class="text-muted small">' + esc(j.jam_mulai.substring(0, 5)) + ' - ' + esc(j.jam_selesai.substring(0, 5)) + '</span></td>' +
            '<td>' + esc(j.kuota_member) + ' member</td>' +
            '<td><span class="badge ' + badge + '">' + esc(j.status_jadwal) + '</span></td>' +
            '<td class="text-end pe-3 text-nowrap">' +
            '<a href="jadwal-edit.html?id=' + j.id + '" class="btn btn-sm btn-warning">Edit</a> ' +
            '<button type="button" class="btn btn-sm btn-danger" data-delete="' + j.id + '">Hapus</button></td></tr>';
    }).join('') : '<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada jadwal trainer.</td></tr>';

    page.innerHTML =
        '<div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">' +
        '<div><h4 class="fw-bold mb-1">Jadwal Trainer Gym</h4>' +
        '<p class="text-muted small mb-0">Kelola sesi latihan trainer, hari, jam, kuota member, dan status jadwal.</p></div>' +
        '<a href="jadwal-create.html" class="btn btn-danger"><i class="bi bi-plus-lg me-1"></i> Tambah Jadwal</a></div>' +

        '<div class="card border-0 shadow-sm mb-4"><div class="card-body">' +
        '<form action="jadwal-trainer.html" method="get" class="row g-2 align-items-end">' +
        '<div class="col-12 col-md-5"><label for="search" class="form-label small fw-medium mb-1">Cari Trainer / Kode / Spesialisasi</label>' +
        '<input type="text" id="search" name="search" value="' + esc(search) + '" class="form-control" placeholder="Contoh: JWL-001, Coach Fahmi Albobotoh, atau HIIT..."></div>' +
        '<div class="col-12 col-md-4"><label for="hari" class="form-label small fw-medium mb-1">Filter Hari</label>' +
        '<select id="hari" name="hari" class="form-select"><option value="">-- Semua Hari --</option>' + hariOptions + '</select></div>' +
        '<div class="col-12 col-md-3 d-flex gap-2"><button type="submit" class="btn btn-dark w-100">Filter</button>' +
        '<a href="jadwal-trainer.html" class="btn btn-outline-secondary">Reset</a></div></form></div></div>' +

        '<div class="card border-0 shadow-sm"><div class="table-responsive"><table class="table table-hover align-middle mb-0">' +
        '<thead class="table-light"><tr><th class="ps-3">Kode</th><th>Nama Trainer</th><th>Spesialisasi</th><th>Hari &amp; Jam</th><th>Kuota</th><th>Status</th><th class="text-end pe-3">Aksi</th></tr></thead>' +
        '<tbody id="jadwal-tbody">' + rows + '</tbody></table></div></div>';

    document.getElementById('jadwal-tbody').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-delete]');
        if (!btn) return;
        if (!confirm('Hapus jadwal ini?')) return;

        var j = Gym.jadwal.find(btn.getAttribute('data-delete'));
        if (!j) {
            Gym.setFlash('error', 'Data jadwal trainer tidak ditemukan.');
        } else {
            Gym.jadwal.remove(j.id);
            Gym.setFlash('success', 'Jadwal "' + j.kode_jadwal + '" berhasil dihapus.');
        }
        Gym.go('jadwal-trainer.html');
    });
})();
