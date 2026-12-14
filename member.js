
/* ===================================================
 *  PAGES : MEMBER (ข้อ 5, 6, 18, 21)
 * =================================================== */
function memberDocTable(rows, emptyText){
  var body = rows.map(function(r){
    return '<tr style="cursor:pointer" onclick="openDocDetail(\''+r.doc_id+'\')">'+
      '<td class="fw-semibold">'+esc(r.doc_no)+'</td>'+
      '<td>'+esc(r.subject)+'</td>'+
      '<td class="text-nowrap">'+thDate(r.doc_date)+'</td>'+
      '<td>'+esc(r.sender)+'</td>'+
      '<td>'+speedBadge(r.speed)+'</td>'+
      '<td>'+badge(r.status)+'</td>'+
      '<td><button class="btn btn-sm btn-primary"><i class="bi bi-folder2-open"></i> เปิดอ่าน</button></td></tr>';
  }).join('') || '<tr><td colspan="7" class="text-center text-muted py-4">'+(emptyText||'ไม่พบข้อมูล')+'</td></tr>';
  return '<div class="card"><div class="tbl-wrap"><table class="table table-hover mb-0">'+
    '<thead><tr><th>เลขที่หนังสือ</th><th>เรื่อง</th><th>ลงวันที่</th><th>จาก</th>'+
    '<th>ชั้นความเร็ว</th><th>สถานะ</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div></div>';
}

function memberList(title, icon, filter){
  return function(){
    API('doc.inbox', filter || {}).then(function(rows){
      $('page').innerHTML =
        '<h4 class="page-title mb-3"><i class="bi '+icon+' me-2"></i>'+title+
        ' <span class="badge bg-secondary">'+rows.length+'</span></h4>'+
        '<div class="card mb-3"><div class="card-body row g-2">'+
          '<div class="col-md-4"><input class="form-control" id="fKw" placeholder="🔍 ค้นหา เลขที่ / เรื่อง / ผู้ส่ง"></div>'+
          '<div class="col-md-3">'+ThaiDate.html('fFrom','',{label:'ตั้งแต่'})+'</div>'+
          '<div class="col-md-3">'+ThaiDate.html('fTo','',{label:'ถึง'})+'</div>'+
          '<div class="col-md-2"><button class="btn btn-primary w-100" id="btnF">ค้นหา</button></div>'+
        '</div></div><div id="tblBox">'+memberDocTable(rows)+'</div>';
      $('btnF').onclick = function(){
        var f = Object.assign({}, filter, {keyword:$('fKw').value, date_from:$('fFrom').value, date_to:$('fTo').value});
        API('doc.inbox', f).then(function(rs){ $('tblBox').innerHTML = memberDocTable(rs); });
      };
    });
  };
}

const PAGES_MEMBER = {
  '#/dashboard': function(){
    API('dash.member',{}).then(function(d){
      var c = d.cards;
      var card = function(icon, label, num, color){
        return '<div class="col-6 col-md-4 col-xl-2"><div class="card stat-card h-100"><div class="card-body d-flex align-items-center gap-3">'+
          '<div class="ic" style="background:'+color+'"><i class="bi '+icon+'"></i></div>'+
          '<div><div class="stat-num">'+num+'</div><div class="text-muted small">'+label+'</div></div></div></div></div>';
      };
      $('page').innerHTML =
        '<h4 class="page-title mb-1">สวัสดี, '+esc(State.user.fullname)+'</h4>'+
        '<p class="text-muted">'+esc(State.user.agency)+' • '+esc(State.user.group_name)+'</p>'+
        '<div class="row g-3 mb-4">'+
          card('bi-inbox-fill','หนังสือใหม่',c.new_docs,'#2563eb')+
          card('bi-envelope-fill','ยังไม่ได้อ่าน',c.unread,'#0891b2')+
          card('bi-pencil-square','รอดำเนินการ',c.pending,'#d97706')+
          card('bi-reply-fill','ส่งกลับแล้ว',c.replied,'#ea580c')+
          card('bi-check2-circle','ดำเนินการเสร็จ',c.done,'#16a34a')+
          card('bi-journals','ทั้งหมด',c.total,'#64748b')+
        '</div>'+
        '<h5 class="page-title mb-2">📥 หนังสือล่าสุด</h5>'+ memberDocTable(d.latest,'ยังไม่มีหนังสือ');
    });
  },
  '#/received' : memberList('หนังสือที่ได้รับ','bi-inbox-fill',{}),
  '#/unread'   : memberList('หนังสือที่ยังไม่ได้อ่าน','bi-envelope-fill',{status:'NEW'}),
  '#/mypending': memberList('หนังสือรอดำเนินการ','bi-pencil-square',{status:'PENDING'}),
  '#/history'  : memberList('ประวัติหนังสือทั้งหมด','bi-journals',{}),

  '#/sentback': function(){
    API('reply.listMine',{}).then(function(rows){
      var body = rows.map(function(r){
        var files = r.files.map(function(f){
          return '<button class="btn btn-sm btn-link p-0 me-2" onclick="openFile(\''+f.id+'\',true)"><i class="bi bi-paperclip"></i>'+esc(f.name)+'</button>';
        }).join('') || '-';
        return '<tr><td class="text-nowrap">'+thDateTime(r.created_at)+'</td><td>'+esc(r.doc_no)+'</td>'+
          '<td>'+esc(r.subject)+'</td><td>'+speedBadge(r.speed)+'</td><td>'+badge(r.status)+'</td>'+
          '<td class="small">'+files+'</td><td class="small text-muted">'+esc(r.admin_note||'-')+'</td></tr>';
      }).join('') || '<tr><td colspan="7" class="text-center text-muted py-4">ยังไม่มีการส่งกลับ</td></tr>';
      $('page').innerHTML =
        '<div class="d-flex justify-content-between mb-3"><h4 class="page-title mb-0"><i class="bi bi-reply-fill me-2"></i>หนังสือที่ส่งกลับ</h4>'+
        '<button class="btn btn-primary" onclick="openReplyForm(null)"><i class="bi bi-plus-lg me-1"></i>ส่งหนังสือกลับ</button></div>'+
        '<div class="card"><div class="tbl-wrap"><table class="table table-hover mb-0"><thead><tr>'+
        '<th>วันที่ส่ง</th><th>เลขที่หนังสือ</th><th>เรื่อง</th><th>ชั้นความเร็ว</th><th>สถานะ</th><th>ไฟล์แนบ</th><th>หมายเหตุจากผู้ดูแล</th>'+
        '</tr></thead><tbody>'+body+'</tbody></table></div></div>';
    });
  }
};

/* ---------- ฟอร์มส่งหนังสือกลับ (ข้อ 6) ---------- */
function openReplyForm(parentDoc){
  var body =
  '<form id="frmRp" class="row g-3">'+
    (parentDoc ? '<div class="col-12"><div class="alert alert-info py-2 mb-0">อ้างถึงหนังสือ <b>'+esc(parentDoc.doc_no)+'</b> เรื่อง '+esc(parentDoc.subject)+'</div></div>' : '')+
    '<div class="col-md-6"><label class="form-label req">เลขที่หนังสือ</label><input class="form-control" id="rpNo" value="'+(parentDoc?esc(parentDoc.doc_no):'')+'" required></div>'+
    '<div class="col-md-3"><label class="form-label req">ลงวันที่</label><input type="date" class="form-control" id="rpDate" required></div>'+
    '<div class="col-md-3"><label class="form-label">ชั้นความเร็ว</label><select class="form-select" id="rpSpeed">'+
      ['ปกติ','ด่วน','ด่วนมาก','ด่วนที่สุด'].map(function(s){return '<option>'+s+'</option>';}).join('')+'</select></div>'+
    '<div class="col-12"><label class="form-label req">เรื่อง</label><input class="form-control" id="rpSubj" value="'+(parentDoc?'ตอบกลับ: '+esc(parentDoc.subject):'')+'" required></div>'+
    '<div class="col-12"><label class="form-label">หมายเหตุ / รายละเอียด</label><textarea class="form-control" id="rpNote" rows="4"></textarea></div>'+
    '<div class="col-12"><label class="form-label">แนบไฟล์ (PDF, DOC, XLS, JPG, PNG — ไม่เกิน '+CFG.maxMB+' MB/ไฟล์)</label>'+
      '<input type="file" class="form-control" id="rpFiles" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"></div>'+
    '<div class="col-12 small text-muted">ผู้ส่ง: <b>'+esc(State.user.fullname)+'</b> • '+esc(State.user.agency)+'</div>'+
  '</form>';
  showModal('<i class="bi bi-reply me-2"></i>ส่งหนังสือกลับผู้ดูแล', body,
    '<button class="btn btn-secondary" data-bs-dismiss="modal">ยกเลิก</button>'+
    '<button class="btn btn-primary" id="btnRpSend"><i class="bi bi-send me-1"></i>ส่งหนังสือ</button>');

  $('rpDate').value = new Date().toISOString().substring(0,10);
  $('btnRpSend').onclick = function(){
    var b = this;
    if (!$('rpNo').value || !$('rpSubj').value) return toast('กรุณากรอกข้อมูลที่จำเป็น','error');
    b.disabled = true; b.innerHTML = 'กำลังส่ง...';
    readFiles($('rpFiles')).then(function(files){
      return API('reply.create', {
        doc_id: parentDoc ? parentDoc.id : '', doc_no: $('rpNo').value, doc_date: $('rpDate').value,
        subject: $('rpSubj').value, speed: $('rpSpeed').value, note: $('rpNote').value, files: files
      });
    }).then(function(){
      toast('ส่งหนังสือกลับเรียบร้อย','success'); closeModal(); Router.go('#/sentback');
    }).catch(function(e){ toast(e.message,'error'); b.disabled=false; b.innerHTML='ส่งหนังสือ'; });
  };
}