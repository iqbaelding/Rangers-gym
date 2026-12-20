(function () {
    'use strict';
    var esc = Gym.esc;

    if (!Gym.requireRole('admin')) return;

    var page = Gym.mountLayout({ title: 'Dashboard Member Gym', active: 'dashboard' });

    var params = Gym.getParams();
    var search = (params.get('search') || '').trim();
    var selectedPaket = (params.get('paket_membership') || '').trim();

    var paketList = Gym.uniqueSorted(Gym.DEFAULT_PAKET.concat(Gym.members.paketList()));
    var memberList = Gym.members.filtered(search, selectedPaket);

    var paketOptions = paketList.map(function (p) {
        return '<option value="' + esc(p) + '"' + (selectedPaket === p ? ' selected' : '') + '>' + esc(p) + '</option>';
    }).join('');

    var rows;
    if (!memberList.length) {
        rows = '<tr><td colspan="6" class="text-center py-4 text-muted">Belum ada data member atau tidak sesuai filter.</td></tr>';
    } else {
        rows = memberList.map(function (m, i) {
            return '<tr>' +
                '<td class="ps-3">' + (i + 1) + '</td>' +
                '<td><span class="badge text-bg-dark">' + esc(m.kode_member) + '</span></td>' +
                '<td class="fw-semibold">' + esc(m.nama_member) + '</td>' +
                '<td>' + esc(m.email) + '</td>' +
                '<td><span class="badge text-bg-danger-subtle text-danger border border-danger-subtle">' + esc(m.paket_membership) + '</span></td>' +
                '<td class="text-end pe-3 text-nowrap">' +
                '<a href="member-edit.html?id=' + m.id + '" class="btn btn-sm btn-warning">Edit</a> ' +
                '<button type="button" class="btn btn-sm btn-danger" data-delete="' + m.id + '">Hapus</button>' +
                '</td></tr>';
        }).join('');
    }

    page.innerHTML =
        '<div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">' +
        '<div><h4 class="fw-bold mb-1">Dashboard Member Gym</h4>' +
        '<p class="text-muted small mb-0">Kelola data member (`kode_member`, `nama_member`, `email`, `paket_membership`).</p></div>' +
        '<a href="member-create.html" class="btn btn-danger"><i class="bi bi-plus-lg me-1"></i> Tambah Member</a>' +
        '</div>' +

        '<div class="row g-3 mb-4">' +
        '<div class="col-12 col-sm-6 col-xl-4"><div class="card border-0 shadow-sm h-100"><div class="card-body d-flex align-items-center justify-content-between">' +
        '<div><div class="text-muted small mb-1">Total Member Terdaftar</div><h3 class="fw-bold mb-0">' + memberList.length + '</h3></div>' +
        '<div class="bg-danger-subtle text-danger rounded-3 p-3"><i class="bi bi-people-fill fs-4"></i></div></div></div></div>' +

        '<div class="col-12 col-sm-6 col-xl-4"><div class="card border-0 shadow-sm h-100"><div class="card-body d-flex align-items-center justify-content-between">' +
        '<div><div class="text-muted small mb-1">Jenis Paket Membership</div><h3 class="fw-bold mb-0">' + paketList.length + '</h3></div>' +
        '<div class="bg-primary-subtle text-primary rounded-3 p-3"><i class="bi bi-award-fill fs-4"></i></div></div></div></div>' +

        '<div class="col-12 col-xl-4"><div class="card border-0 shadow-sm h-100"><div class="card-body d-flex align-items-center justify-content-between">' +
        '<div><div class="text-muted small mb-1">Filter Paket Aktif</div>' +
        '<div class="fw-semibold">' + (selectedPaket ? esc(selectedPaket) : 'Semua Paket') + '</div>' +
        (search ? '<div class="small text-danger">Pencarian: "' + esc(search) + '"</div>' : '') +
        '</div>' +
        '<div class="bg-success-subtle text-success rounded-3 p-3"><i class="bi bi-funnel-fill fs-4"></i></div></div></div></div>' +
        '</div>' +

        '<div class="card border-0 shadow-sm mb-4"><div class="card-body">' +
        '<form action="index.html" method="get" class="row g-2 align-items-end">' +
        '<div class="col-12 col-md-5"><label for="search" class="form-label small fw-medium mb-1">Cari Nama / Kode Member</label>' +
        '<input type="text" id="search" name="search" value="' + esc(search) + '" class="form-control" placeholder="Contoh: MBR-001 atau Andi..."></div>' +
        '<div class="col-12 col-md-4"><label for="paket_membership" class="form-label small fw-medium mb-1">Paket Membership</label>' +
        '<select id="paket_membership" name="paket_membership" class="form-select"><option value="">-- Semua Paket Membership --</option>' + paketOptions + '</select></div>' +
        '<div class="col-12 col-md-3 d-flex gap-2">' +
        '<button type="submit" class="btn btn-dark w-100"><i class="bi bi-search me-1"></i> Filter</button>' +
        '<a href="index.html" class="btn btn-outline-secondary">Reset</a></div>' +
        '</form></div></div>' +

        '<div class="card border-0 shadow-sm">' +
        '<div class="card-header bg-white py-3"><h6 class="fw-bold mb-0">Daftar Member Gym</h6></div>' +
        '<div class="table-responsive"><table class="table table-hover align-middle mb-0">' +
        '<thead class="table-light"><tr>' +
        '<th class="ps-3" style="width: 60px;">No</th><th>Kode Member</th><th>Nama Member</th><th>Email</th><th>Paket Membership</th>' +
        '<th class="text-end pe-3" style="width: 150px;">Aksi</th></tr></thead>' +
        '<tbody id="member-tbody">' + rows + '</tbody></table></div></div>';

    // Hapus member
    document.getElementById('member-tbody').addEventListener('click', function (e) {
        var btn = e.target.closest('[data-delete]');
        if (!btn) return;
        if (!confirm('Hapus member ini?')) return;

        var member = Gym.members.find(btn.getAttribute('data-delete'));
        if (!member) {
            Gym.setFlash('error', 'Data member tidak ditemukan.');
        } else {
            Gym.members.remove(member.id);
            Gym.setFlash('success', 'Member "' + member.nama_member + '" berhasil dihapus.');
        }
        Gym.go('index.html');
    });
})();
