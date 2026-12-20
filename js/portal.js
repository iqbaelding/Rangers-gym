(function () {
    'use strict';
    var esc = Gym.esc;

    // Hanya member yang boleh membuka portal
    if (!Gym.requireRole('member')) return;

    var page = Gym.mountLayout({ title: 'Dashboard Member - IRONPULSE GYM', active: '' });
    var sess = Gym.session.get();

    // Cari data member: lewat member_id, kalau tidak ada lewat email
    var memberId = parseInt(sess.member_id, 10) || 0;
    var member = memberId > 0 ? Gym.members.find(memberId) : null;
    if (!member) {
        member = Gym.members.all().filter(function (m) { return m.email === sess.user_email; })[0] || null;
    }

    var selectedHari = (Gym.getParams().get('hari') || '').trim();
    var jadwalList = Gym.jadwal.filtered(null, selectedHari);
    var pembayaranList = member ? Gym.pembayaran.byMember(member.id) : [];
    var latest = pembayaranList[0] || null;

    var hariOptions = Gym.HARI_LIST.map(function (h) {
        return '<option value="' + esc(h) + '"' + (selectedHari === h ? ' selected' : '') + '>' + esc(h) + '</option>';
    }).join('');

    var jadwalRows = jadwalList.length ? jadwalList.map(function (j) {
        return '<tr>' +
            '<td class="ps-3"><span class="badge text-bg-dark">' + esc(j.kode_jadwal) + '</span></td>' +
            '<td class="fw-semibold">' + esc(j.nama_trainer) + '</td>' +
            '<td>' + esc(j.spesialisasi) + '</td>' +
            '<td>' + esc(j.hari) + ', ' + esc(j.jam_mulai.substring(0, 5)) + ' - ' + esc(j.jam_selesai.substring(0, 5)) + '</td>' +
            '<td>' + esc(j.kuota_member) + ' member</td>' +
            '<td><span class="badge text-bg-success">' + esc(j.status_jadwal) + '</span></td></tr>';
    }).join('') : '<tr><td colspan="6" class="text-center py-4 text-muted">Tidak ada jadwal pada filter ini.</td></tr>';

    var payRows = pembayaranList.length ? pembayaranList.map(function (p) {
        return '<tr>' +
            '<td class="ps-3 fw-semibold">' + esc(p.kode_invoice) + '</td>' +
            '<td>' + esc(p.paket_membership) + '</td>' +
            '<td>' + esc(Gym.rupiah(p.nominal)) + '</td>' +
            '<td>' + esc(p.tanggal_bayar) + '</td>' +
            '<td>' + esc(p.tanggal_berakhir) + '</td>' +
            '<td><span class="badge text-bg-primary">' + esc(p.status_bayar) + '</span></td></tr>';
    }).join('') : '<tr><td colspan="6" class="text-center py-4 text-muted">Belum ada catatan pembayaran.</td></tr>';

    page.innerHTML =
        '<div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">' +
        '<div><h4 class="fw-bold mb-1">Dashboard Member</h4>' +
        '<p class="text-muted small mb-0">Halo, <strong>' + esc(sess.user_nama || 'Member') + '</strong> — cek paket aktif, jadwal trainer, dan pembayaran Anda.</p></div>' +
        '<button type="button" id="btn-logout" class="btn btn-outline-dark btn-sm"><i class="bi bi-box-arrow-right me-1"></i> Logout</button>' +
        '</div>' +

        '<div class="row g-3 mb-4">' +
        '<div class="col-12 col-md-4"><div class="card border-0 shadow-sm h-100"><div class="card-body">' +
        '<div class="text-muted small mb-1">Kode Member</div>' +
        '<div class="fs-5 fw-bold">' + esc(member ? member.kode_member : '-') + '</div>' +
        '<div class="small text-muted">' + esc(member ? member.nama_member : sess.user_email) + '</div></div></div></div>' +

        '<div class="col-12 col-md-4"><div class="card border-0 shadow-sm h-100"><div class="card-body">' +
        '<div class="text-muted small mb-1">Paket Membership Aktif</div>' +
        '<div class="fs-5 fw-bold text-danger">' + esc(member ? member.paket_membership : 'Belum Terhubung') + '</div>' +
        '<div class="small text-muted">Status keanggotaan terdaftar</div></div></div></div>' +

        '<div class="col-12 col-md-4"><div class="card border-0 shadow-sm h-100"><div class="card-body">' +
        '<div class="text-muted small mb-1">Pembayaran Terakhir</div>' +
        '<div class="fs-5 fw-bold">' + esc(latest ? latest.status_bayar : 'Belum Ada') + '</div>' +
        '<div class="small text-muted">' + (latest ? esc(Gym.rupiah(latest.nominal)) + ' • s/d ' + esc(latest.tanggal_berakhir) : '-') + '</div>' +
        '</div></div></div></div>' +

        '<div class="card border-0 shadow-sm mb-4">' +
        '<div class="card-header bg-white py-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">' +
        '<h6 class="fw-bold mb-0">Cek Jadwal Trainer</h6>' +
        '<form action="portal-member.html" method="get" class="d-flex gap-2">' +
        '<select name="hari" class="form-select form-select-sm"><option value="">Semua Hari</option>' + hariOptions + '</select>' +
        '<button type="submit" class="btn btn-sm btn-dark">Filter</button></form></div>' +
        '<div class="table-responsive"><table class="table table-hover align-middle mb-0">' +
        '<thead class="table-light"><tr><th class="ps-3">Kode</th><th>Trainer</th><th>Spesialisasi</th><th>Hari &amp; Jam</th><th>Kuota</th><th>Status</th></tr></thead>' +
        '<tbody>' + jadwalRows + '</tbody></table></div></div>' +

        '<div class="card border-0 shadow-sm">' +
        '<div class="card-header bg-white py-3"><h6 class="fw-bold mb-0">Riwayat Pembayaran Membership</h6></div>' +
        '<div class="table-responsive"><table class="table table-hover align-middle mb-0">' +
        '<thead class="table-light"><tr><th class="ps-3">Invoice</th><th>Paket</th><th>Nominal</th><th>Tanggal Bayar</th><th>Berlaku s/d</th><th>Status</th></tr></thead>' +
        '<tbody>' + payRows + '</tbody></table></div></div>';

    document.getElementById('btn-logout').addEventListener('click', Gym.logout);
})();
