
/* ===================================================
 *  JsReport.html : หน้ารายงาน แสดง วัน เดือน ปี พ.ศ. ทั้งหมด
 * =================================================== */
var TH_M_LONG = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน',
                 'กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];

/* ---------- ตัวช่วยวันที่ พ.ศ. ---------- */
function thDateLong(s){ var p = _parseISO(s); return p ? p.d + ' ' + TH_M_LONG[p.m-1] + ' ' + (p.y + 543) : '-'; }
function isoYMD(y, m, d){ return y + '-' + ('0'+m).slice(-2) + '-' + ('0'+d).slice(-2); }
function todayBE(){                         // ใช้ตั้งชื่อไฟล์ เช่น 2568-01-15
  var d = new Date();
  return (d.getFullYear()+543) + '-' + ('0'+(d.getMonth()+1)).slice(-2) + '-' + ('0'+d.getDate()).slice(-2);
}
function nowThai(){
  var d = new Date();
  return thDateLong(ThaiDate.todayISO()) + ' เวลา ' + ('0'+d.getHours()).slice(-2) + ':' + ('0'+d.getMinutes()).slice(-2) + ' น.';
}
function currentFiscalBE(){ var d = new Date(); return (d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear()) + 543; }
function fiscalRange(be){ var y = be - 543; return {from: isoYMD(y-1, 10, 1), to: isoYMD(y, 9, 30)}; }
function periodLabel(from, to){
  if (!from && !to) return 'ทุกช่วงเวลา';
  if (from && to)   return 'ตั้งแต่วันที่ ' + thDateLong(from) + ' ถึงวันที่ ' + thDateLong(to);
  if (from)         return 'ตั้งแต่วันที่ ' + thDateLong(from) + ' เป็นต้นไป';
  return 'จนถึงวันที่ ' + thDateLong(to);
}

/** กำหนดค่าให้ตัวเลือกวันที่ พ.ศ. ผ่านโค้ด (ใช้กับปุ่มเลือกช่วงเวลาด่วน) */
ThaiDate.set = function(id, iso){
  if (!$(id + '_y')) return;
  var p = _parseISO(iso);
  if (!p){ $(id+'_d').value = ''; $(id+'_m').value = ''; $(id+'_y').value = ''; $(id).value = ''; return; }
  var ys = $(id + '_y');
  if (!ys.querySelector('option[value="'+p.y+'"]')){
    var o = document.createElement('option'); o.value = p.y; o.text = p.y + 543; ys.appendChild(o);
  }
  $(id+'_d').value = p.d; $(id+'_m').value = p.m; ys.value = p.y;
  ThaiDate.sync(id);
};

/* ---------- ประเภทรายงาน ---------- */
var RPT_TYPES = [
  ['ALL','หนังสือทั้งหมด'], ['OUTGOING','หนังสือส่งออก'], ['INCOMING','หนังสือเข้า (สมาชิกส่งกลับ)'],
  ['BY_GROUP','แยกตามกลุ่มสังกัด'], ['BY_MEMBER','แยกตามสมาชิก'],
  ['UNREAD','หนังสือยังไม่เปิดอ่าน'], ['PENDING','หนังสือรอดำเนินการ'], ['DONE','หนังสือเสร็จสิ้น'],
  ['DAILY','สถิติรายวัน'], ['MONTHLY','สถิติรายเดือน'], ['YEARLY','สถิติรายปี (ปีปฏิทิน)'], ['FISCAL','สถิติรายปีงบประมาณ']
];
var RPT_COLORS = ['#2563eb','#f59e0b','#16a34a','#dc2626','#7c3aed','#0891b2','#db2777','#65a30d'];

/* ===================================================
 *  หน้ารายงาน (ใช้แทนของเดิมใน PAGES_ADMIN)
 * =================================================== */
PAGES_ADMIN['#/reports'] = function(){
  var fy = currentFiscalBE(), fyOpt = '<option value="">— เลือกปีงบประมาณ —</option>';
  for (var i = 0; i < 6; i++) fyOpt += '<option value="'+(fy-i)+'">ปีงบประมาณ '+(fy-i)+'</option>';

  $('page').innerHTML =
  '<h4 class="page-title mb-3"><i class="bi bi-bar-chart-fill me-2"></i>รายงานและสถิติ</h4>'+
  '<div class="card mb-3"><div class="card-body">'+
    '<div class="row g-2 align-items-end">'+
      '<div class="col-lg-3"><label class="form-label small mb-1">ประเภทรายงาน</label>'+
        '<select class="form-select" id="rpType">'+RPT_TYPES.map(function(t){
          return '<option value="'+t[0]+'">'+t[1]+'</option>'; }).join('')+'</select></div>'+
      '<div class="col-lg-3"><label class="form-label small mb-1">ตั้งแต่วันที่</label>'+ThaiDate.html('rpFrom')+'</div>'+
      '<div class="col-lg-3"><label class="form-label small mb-1">ถึงวันที่</label>'+ThaiDate.html('rpTo')+'</div>'+
      '<div class="col-lg-3"><label class="form-label small mb-1">ปีงบประมาณ</label>'+
        '<select class="form-select" id="rpFY">'+fyOpt+'</select></div>'+
    '</div>'+
    '<div class="d-flex flex-wrap gap-2 mt-3">'+
      '<span class="small text-muted align-self-center me-1">ช่วงเวลาด่วน:</span>'+
      ['today:วันนี้','month:เดือนนี้','lastmonth:เดือนที่แล้ว','year:ปีนี้ (ม.ค.–ธ.ค.)','fiscal:ปีงบประมาณนี้','all:ทั้งหมด']
        .map(function(s){ var a = s.split(':');
          return '<button type="button" class="btn btn-sm btn-outline-secondary rp-pre" data-p="'+a[0]+'">'+a[1]+'</button>'; }).join('')+
      '<div class="ms-auto d-flex gap-2">'+
        '<button class="btn btn-primary" id="rpGo"><i class="bi bi-search me-1"></i>แสดงรายงาน</button>'+
        '<button class="btn btn-success" id="rpXls"><i class="bi bi-file-earmark-excel me-1"></i>Excel</button>'+
        '<button class="btn btn-danger"  id="rpPdf"><i class="bi bi-printer me-1"></i>พิมพ์ / PDF</button>'+
      '</div>'+
    '</div>'+
  '</div></div>'+
  '<div id="rpSum" class="row g-3 mb-3"></div>'+
  '<div class="card mb-3"><div class="card-header" id="rpHead">กราฟ</div>'+
    '<div class="card-body"><div style="height:320px"><canvas id="rpChart"></canvas></div></div></div>'+
  '<div class="card"><div class="card-header d-flex justify-content-between">'+
    '<span id="rpTitle">ตารางข้อมูล</span><span class="small text-muted" id="rpCount"></span></div>'+
    '<div class="tbl-wrap" id="rpTbl"></div></div>';

  /* ปุ่มช่วงเวลาด่วน */
  document.querySelectorAll('.rp-pre').forEach(function(b){
    b.onclick = function(){ rpPreset(b.dataset.p); $('rpFY').value = ''; loadReport(); };
  });
  $('rpFY').onchange = function(){
    if (!this.value) return;
    var r = fiscalRange(+this.value);
    ThaiDate.set('rpFrom', r.from); ThaiDate.set('rpTo', r.to); loadReport();
  };
  $('rpGo').onclick  = loadReport;
  $('rpXls').onclick = function(){ exportReportCSV(window._rpData); };
  $('rpPdf').onclick = function(){ printReport(window._rpData); };

  rpPreset('fiscal');          // ค่าเริ่มต้น: ปีงบประมาณปัจจุบัน
  $('rpFY').value = String(fy);
  loadReport();
};

function rpPreset(kind){
  var d = new Date(), y = d.getFullYear(), m = d.getMonth() + 1, f = '', t = '';
  if (kind === 'today')     { f = t = ThaiDate.todayISO(); }
  if (kind === 'month')     { f = isoYMD(y, m, 1); t = isoYMD(y, m, new Date(y, m, 0).getDate()); }
  if (kind === 'lastmonth') { var ly = m === 1 ? y-1 : y, lm = m === 1 ? 12 : m-1;
                              f = isoYMD(ly, lm, 1); t = isoYMD(ly, lm, new Date(ly, lm, 0).getDate()); }
  if (kind === 'year')      { f = isoYMD(y, 1, 1); t = isoYMD(y, 12, 31); }
  if (kind === 'fiscal')    { var r = fiscalRange(currentFiscalBE()); f = r.from; t = r.to; }
  ThaiDate.set('rpFrom', f); ThaiDate.set('rpTo', t);
}

function loadReport(){
  var f = $('rpFrom').value, t = $('rpTo').value;
  if (f && t && f > t) return toast('วันที่เริ่มต้นต้องไม่มากกว่าวันที่สิ้นสุด', 'error');
  $('rpTbl').innerHTML = '<div class="text-center py-4"><div class="spinner-border text-primary"></div></div>';
  API('report.get', {type: $('rpType').value, date_from: f, date_to: t})
    .then(function(d){ window._rpData = d; renderReport(d); })
    .catch(function(e){ toast(e.message, 'error'); });
}

function buildReportTable(d){
  var head = '<tr>' + d.columns.map(function(c){ return '<th>'+esc(c)+'</th>'; }).join('') + '</tr>';
  var body = d.rows.map(function(r){
    var total = String(r[0]) === 'รวมทั้งสิ้น' || String(r[1]) === 'รวมทั้งสิ้น';
    return '<tr'+(total ? ' class="fw-bold table-secondary"' : '')+'>' + r.map(function(x){
      return '<td'+(typeof x === 'number' ? ' class="text-end"' : '')+'>'+esc(x)+'</td>';
    }).join('') + '</tr>';
  }).join('') || '<tr><td colspan="'+d.columns.length+'" class="text-center text-muted py-4">ไม่พบข้อมูลในช่วงเวลาที่เลือก</td></tr>';
  return '<table class="table table-hover table-striped table-bordered mb-0"><thead>'+head+'</thead><tbody>'+body+'</tbody></table>';
}

function renderReport(d){
  var s = d.summary;
  var c = function(icon, label, n, color){
    return '<div class="col-6 col-md-4 col-xl-2"><div class="card stat-card h-100"><div class="card-body d-flex align-items-center gap-2">'+
      '<div class="ic" style="background:'+color+';width:42px;height:42px;font-size:19px"><i class="bi '+icon+'"></i></div>'+
      '<div><div class="stat-num" style="font-size:23px">'+n+'</div><div class="text-muted small">'+label+'</div></div></div></div></div>';
  };
  $('rpSum').innerHTML =
    c('bi-send-fill','หนังสือส่งออก',s.outgoing,'#2563eb') + c('bi-inbox-fill','หนังสือเข้า',s.incoming,'#0ea5e9') +
    c('bi-envelope-open','เปิดอ่านแล้ว',s.read,'#16a34a') + c('bi-envelope','ยังไม่เปิดอ่าน',s.unread,'#f59e0b') +
    c('bi-hourglass-split','รอดำเนินการ',s.pending,'#d97706') + c('bi-check2-all','เสร็จสิ้น',s.done,'#059669');

  $('rpHead').innerHTML  = '<b>'+esc(d.title)+'</b> <span class="text-muted small">• '+esc(d.period)+'</span>';
  $('rpTitle').innerHTML = '<b>'+esc(d.title)+'</b>';
  $('rpCount').textContent = 'ข้อมูล ณ ' + d.printed_at;
  $('rpTbl').innerHTML = buildReportTable(d);

  if (window._rpChart) window._rpChart.destroy();
  var isPie = d.chart === 'doughnut';
  window._rpChart = new Chart($('rpChart'), {
    type: d.chart,
    data: {labels: d.labels, datasets: d.datasets.map(function(ds, i){
      return {label: ds.label, data: ds.data, tension: .3, borderRadius: 5, fill: false,
        backgroundColor: isPie ? RPT_COLORS : RPT_COLORS[i], borderColor: isPie ? '#fff' : RPT_COLORS[i]};
    })},
    options: {responsive: true, maintainAspectRatio: false,
      plugins: {legend: {position: isPie ? 'right' : 'top'}},
      scales: isPie ? {} : {y: {beginAtZero: true, ticks: {precision: 0}}}}
  });
}

/* ===================================================
 *  Export Excel (CSV UTF-8) — หัวรายงานและชื่อไฟล์เป็น พ.ศ.
 * =================================================== */
function _csvCell(v){ return '"' + String(v === null || v === undefined ? '' : v).replace(/"/g, '""') + '"'; }
function _download(name, text){
  var blob = new Blob(['\uFEFF' + text], {type: 'text/csv;charset=utf-8;'});
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}
function exportReportCSV(d){
  if (!d) return toast('กรุณากดแสดงรายงานก่อน', 'warn');
  var lines = [
    [_csvCell(CFG.orgName)], [_csvCell(d.title)], [_csvCell(d.period)],
    [_csvCell('พิมพ์เมื่อ ' + d.printed_at + '  โดย ' + State.user.fullname)], [''],
    d.columns.map(_csvCell)
  ].concat(d.rows.map(function(r){ return r.map(_csvCell); }));
  _download(d.title + '_' + todayBE() + '.csv', lines.map(function(l){ return l.join(','); }).join('\r\n'));
}

/* ===================================================
 *  พิมพ์ / บันทึกเป็น PDF — รูปแบบรายงานราชการ
 * =================================================== */
function _printWindow(title, sub, tableHtml, landscape){
  var w = window.open('', '_blank');
  if (!w) return toast('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณาอนุญาต Pop-up', 'error');
  var logo = CFG.logo ? '<img src="'+esc(CFG.logo)+'" style="height:64px;margin-bottom:6px">' : '';
  w.document.write(
    '<html><head><meta charset="utf-8"><title>'+esc(title)+'</title>'+
    '<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">'+
    '<link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">'+
    '<style>*{font-family:Sarabun,sans-serif}body{padding:18px;font-size:14px}'+
    'table{font-size:13px}th{background:#eef2f9!important;white-space:nowrap}'+
    '@page{size:A4 '+(landscape ? 'landscape' : 'portrait')+';margin:12mm}'+
    '@media print{.no-print{display:none}}</style></head><body>'+
    '<div class="text-center mb-3">'+logo+
      '<h5 class="fw-bold mb-1">'+esc(title)+'</h5>'+
      '<div>'+esc(CFG.orgName)+'</div>'+
      (sub ? '<div class="mt-1">'+esc(sub)+'</div>' : '')+
    '</div>'+ tableHtml +
    '<div class="d-flex justify-content-between mt-4 small">'+
      '<div>พิมพ์เมื่อวันที่ '+esc(nowThai())+'<br>ผู้พิมพ์: '+esc(State.user.fullname)+'</div>'+
      '<div class="text-center" style="min-width:260px">ลงชื่อ ......................................................<br>'+
        '( '+esc(State.user.fullname)+' )<br>'+esc(State.user.position || '')+'<br>ผู้จัดทำรายงาน</div>'+
    '</div>'+
    '<div class="text-center mt-3 no-print"><button class="btn btn-primary" onclick="window.print()">พิมพ์ / บันทึกเป็น PDF</button></div>'+
    '<script>window.onload=function(){setTimeout(function(){window.print();},700);};<\/script>'+
    '</body></html>');
  w.document.close();
}
function printReport(d){
  if (!d) return toast('กรุณากดแสดงรายงานก่อน', 'warn');
  _printWindow(d.title, d.period, buildReportTable(d), d.columns.length > 7);
}

/* ===================================================
 *  ใช้แทน exportCSV / printTable เดิม (หน้าทะเบียนหนังสือ)
 * =================================================== */
function exportCSV(name, table, sub){
  if (!table) return;
  var lines = [_csvCell(CFG.orgName), _csvCell(name)];
  if (sub) lines.push(_csvCell(sub));
  lines.push(_csvCell('พิมพ์เมื่อ ' + nowThai()), '');
  table.querySelectorAll('tr').forEach(function(tr){
    var row = [];
    tr.querySelectorAll('th,td').forEach(function(td){ row.push(_csvCell(td.innerText.trim())); });
    lines.push(row.join(','));
  });
  _download(name + '_' + todayBE() + '.csv', lines.join('\r\n'));
}
function printTable(title, html, sub){ _printWindow(title, sub || '', html, true); }