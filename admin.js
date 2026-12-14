
/* ===================================================
 *  PAGES : ADMIN (ข้อ 3,4,7,12,13,14,16,17,20)
 * =================================================== */
function statCard(icon,label,num,color,link){
  return '<div class="col-6 col-md-4 col-xl-3"><a href="'+(link||'#')+'" class="text-decoration-none">'+
    '<div class="card stat-card h-100"><div class="card-body d-flex align-items-center gap-3">'+
    '<div class="ic" style="background:'+color+'"><i class="bi '+icon+'"></i></div>'+
    '<div><div class="stat-num text-dark">'+num+'</div><div class="text-muted small">'+label+'</div></div>'+
    '</div></div></a></div>';
}

const PAGES_ADMIN = {
  /* ---------- 3. Dashboard Admin ---------- */
  '#/dashboard': function(){
    API('dash.admin',{}).then(function(d){
      var c = d.cards;
      $('page').innerHTML =
        '<h4 class="page-title mb-3"><i class="bi bi-speedometer2 me-2"></i>ภาพรวมระบบสารบรรณ</h4>'+
        '<div class="row g-3 mb-4">'+
          statCard('bi-inbox-fill','📥 หนังสือเข้า (ส่งกลับ)',c.replied,'#0ea5e9','#/incoming')+
          statCard('bi-send-fill','📤 หนังสือส่งออก',c.total_docs,'#2563eb','#/registry')+
          statCard('bi-book','📖 รอเปิดอ่าน',c.unread,'#f59e0b','#/registry')+
          statCard('bi-arrow-repeat','🔄 รอดำเนินการ',c.pending,'#d97706','#/pending')+
          statCard('bi-people-fill','👥 สมาชิก',c.members,'#16a34a','#/members')+
          statCard('bi-check2-circle','เปิดอ่านแล้ว',c.read,'#059669','#/registry')+
          statCard('bi-calendar-month','หนังสือเดือนนี้',c.month_docs,'#7c3aed','#/reports')+
          statCard('bi-bell-fill','หนังสือเข้าใหม่',c.incoming_new,'#dc2626','#/incoming')+
        '</div>'+
        '<div class="row g-3 mb-4">'+
          '<div class="col-lg-8"><div class="card h-100"><div class="card-header">📊 จำนวนหนังสือรายเดือน (เข้า/ออก)</div>'+
            '<div class="card-body"><canvas id="ch1" height="110"></canvas></div></div></div>'+
          '<div class="col-lg-4"><div class="card h-100"><div class="card-header">🏢 หนังสือแยกตามกลุ่มงาน</div>'+
            '<div class="card-body"><canvas id="ch2" height="180"></canvas></div></div></div>'+
        '</div>'+
        '<div class="card"><div class="card-header">📚 หนังสือล่าสุด</div><div class="tbl-wrap">'+ registryTable(d.latest) +'</div></div>';

      new Chart($('ch1'), {type:'bar', data:{labels:d.monthly.labels, datasets:[
        {label:'หนังสือส่งออก', data:d.monthly.outgoing, backgroundColor:'#2563eb', borderRadius:5},
        {label:'หนังสือเข้า',   data:d.monthly.incoming, backgroundColor:'#f59e0b', borderRadius:5}
      ]}, options:{responsive:true, scales:{y:{beginAtZero:true, ticks:{precision:0}}}}});

      new Chart($('ch2'), {type:'doughnut', data:{labels:d.by_group.labels, datasets:[
        {data:d.by_group.data, backgroundColor:['#2563eb','#16a34a','#f59e0b','#dc2626','#7c3aed','#0891b2']}
      ]}, options:{plugins:{legend:{position:'bottom'}}}});
    });
  },

  /* ---------- 4. ส่งหนังสือ ---------- */
  '#/send': function(){
    Promise.all([API('group.list',{}), API('user.list',{role:'MEMBER', status:'ACTIVE'})]).then(function(r){
      var groups = r[0], users = r[1];
      $('page').innerHTML =
      '<h4 class="page-title mb-3"><i class="bi bi-send-fill me-2"></i>ส่งหนังสือราชการ</h4>'+
      '<form id="frmSend"><div class="row g-3">'+
        '<div class="col-lg-7"><div class="card"><div class="card-header">ข้อมูลหนังสือ</div><div class="card-body row g-3">'+
          '<div class="col-md-7"><label class="form-label req">เลขที่หนังสือ</label>'+
            '<div class="input-group"><span class="input-group-text">'+esc(CFG.prefix)+'</span>'+
            '<input class="form-control" id="sdNo" placeholder="0021/ว 147" required></div></div>'+
          '<div class="col-md-5"><label class="form-label req">วันที่หนังสือ</label><input type="date" class="form-control" id="sdDate" required></div>'+
          '<div class="col-12"><label class="form-label req">เรื่อง</label><input class="form-control" id="sdSubj" required></div>'+
          '<div class="col-md-4"><label class="form-label">ประเภทหนังสือ</label><select class="form-select" id="sdType">'+
            ['หนังสือภายนอก','หนังสือภายใน','หนังสือเวียน','หนังสือเชิญประชุม','หนังสือประทับตรา','คำสั่ง','ประกาศ']
            .map(function(s){return '<option>'+s+'</option>';}).join('')+'</select></div>'+
          '<div class="col-md-4"><label class="form-label">ชั้นความเร็ว</label><select class="form-select" id="sdSpeed">'+
            ['ปกติ','ด่วน','ด่วนมาก','ด่วนที่สุด'].map(function(s){return '<option>'+s+'</option>';}).join('')+'</select></div>'+
          '<div class="col-md-4"><label class="form-label">ชั้นความลับ</label><select class="form-select" id="sdSecret">'+
            ['ปกติ','ลับ','ลับมาก','ลับที่สุด'].map(function(s){return '<option>'+s+'</option>';}).join('')+'</select></div>'+
          '<div class="col-12"><label class="form-label">รายละเอียด / ข้อความเพิ่มเติม</label><textarea class="form-control" id="sdDetail" rows="5"></textarea></div>'+
          '<div class="col-md-6"><label class="form-label">แนบไฟล์หนังสือ (PDF)</label><input type="file" class="form-control" id="sdFile" multiple accept=".pdf"></div>'+
          '<div class="col-md-6"><label class="form-label">แนบไฟล์เพิ่มเติม</label><input type="file" class="form-control" id="sdExtra" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"></div>'+
        '</div></div></div>'+

        '<div class="col-lg-5"><div class="card h-100"><div class="card-header">เลือกผู้รับ</div><div class="card-body">'+
          '<label class="form-label fw-semibold">📍 ส่งทั้งกลุ่ม/สังกัด</label>'+
          '<div class="border rounded p-2 mb-3">'+ groups.map(function(g){
            return '<div class="form-check"><input class="form-check-input grp" type="checkbox" value="'+g.id+'" id="g'+g.id+'">'+
              '<label class="form-check-label" for="g'+g.id+'">'+esc(g.name)+' <span class="badge bg-light text-dark">'+g.member_count+' คน</span></label></div>';
          }).join('') + '</div>'+
          '<label class="form-label fw-semibold">👤 เลือกรายบุคคล</label>'+
          '<input class="form-control form-control-sm mb-2" id="sdSearch" placeholder="🔍 ค้นหาชื่อ/หน่วยงาน">'+
          '<div class="border rounded p-2" style="max-height:290px;overflow:auto" id="usrBox">'+ users.map(function(u){
            return '<div class="form-check usr-row" data-t="'+esc((u.fullname+' '+u.agency+' '+u.group_name).toLowerCase())+'">'+
              '<input class="form-check-input usr" type="checkbox" value="'+u.id+'" id="u'+u.id+'">'+
              '<label class="form-check-label small" for="u'+u.id+'">'+esc(u.fullname)+
              '<br><span class="text-muted">'+esc(u.agency)+'</span></label></div>';
          }).join('') + '</div>'+
          '<button type="button" class="btn btn-sm btn-outline-secondary mt-2" id="btnAll">เลือกทั้งหมด</button>'+
        '</div></div></div>'+

        '<div class="col-12 text-end"><button class="btn btn-lg btn-primary px-4" id="btnSend">'+
          '<i class="bi bi-send-fill me-1"></i>ส่งหนังสือ</button></div>'+
      '</div></form>';

      $('sdDate').value = new Date().toISOString().substring(0,10);
      $('sdSearch').oninput = function(){
        var kw = this.value.toLowerCase();
        document.querySelectorAll('.usr-row').forEach(function(r){
          r.style.display = r.dataset.t.indexOf(kw) >= 0 ? '' : 'none';
        });
      };
      $('btnAll').onclick = function(){
        var on = this.dataset.on !== '1'; this.dataset.on = on ? '1' : '0';
        document.querySelectorAll('.usr').forEach(function(c){ if (c.closest('.usr-row').style.display !== 'none') c.checked = on; });
        this.textContent = on ? 'ยกเลิกทั้งหมด' : 'เลือกทั้งหมด';
      };
      $('frmSend').onsubmit = function(e){
        e.preventDefault();
        var b = $('btnSend');
        var uids = Array.prototype.map.call(document.querySelectorAll('.usr:checked'), function(c){return c.value;});
        var gids = Array.prototype.map.call(document.querySelectorAll('.grp:checked'), function(c){return c.value;});
        if (!uids.length && !gids.length) return toast('กรุณาเลือกผู้รับอย่างน้อย 1 ราย','error');
        b.disabled = true; b.innerHTML = 'กำลังส่ง...';
        Promise.all([readFiles($('sdFile')), readFiles($('sdExtra'))]).then(function(fs){
          return API('doc.send', {
            doc_no: CFG.prefix + ' ' + $('sdNo').value, doc_date: $('sdDate').value,
            subject: $('sdSubj').value, doc_type: $('sdType').value, speed: $('sdSpeed').value,
            secret: $('sdSecret').value, detail: $('sdDetail').value,
            user_ids: uids, group_ids: gids, files: fs[0], extraFiles: fs[1]
          });
        }).then(function(r){
          toast('ส่งหนังสือสำเร็จ ('+r.reg_no+') ถึงผู้รับ '+r.recipients+' ราย','success');
          Router.go('#/registry');
        }).catch(function(e){ toast(e.message,'error'); b.disabled=false; b.innerHTML='ส่งหนังสือ'; });
      };
    });
  },

  /* ---------- 7. หนังสือเข้า (สมาชิกส่งกลับ) ---------- */
  '#/incoming': function(){ renderIncoming({}); },
  '#/pending' : function(){ renderIncoming({status:'NEW'}); },

  /* ---------- 12. ทะเบียนหนังสือ ---------- */
  '#/registry': function(){
    Promise.all([API('doc.registry',{}), API('group.list',{})]).then(function(r){
      $('page').innerHTML =
      '<div class="d-flex justify-content-between mb-3"><h4 class="page-title mb-0"><i class="bi bi-journals me-2"></i>ทะเบียนหนังสือส่งออก</h4>'+
      '<div><button class="btn btn-success btn-sm" id="btnXls"><i class="bi bi-file-earmark-excel me-1"></i>Export Excel</button> '+
      '<button class="btn btn-danger btn-sm" id="btnPdf"><i class="bi bi-file-earmark-pdf me-1"></i>พิมพ์ / PDF</button></div></div>'+
      '<div class="card mb-3"><div class="card-body row g-2">'+
        '<div class="col-md-3"><input class="form-control" id="qKw" placeholder="🔍 เลขที่ / เรื่อง / ผู้รับ"></div>'+
        '<div class="col-md-2"><select class="form-select" id="qSpeed"><option value="">ทุกชั้นความเร็ว</option>'+
          ['ปกติ','ด่วน','ด่วนมาก','ด่วนที่สุด'].map(function(s){return '<option>'+s+'</option>';}).join('')+'</select></div>'+
        '<div class="col-md-2"><select class="form-select" id="qGrp"><option value="">ทุกกลุ่มงาน</option>'+
          r[1].map(function(g){return '<option value="'+g.id+'">'+esc(g.name)+'</option>';}).join('')+'</select></div>'+
        '<div class="col-md-2"><input type="date" class="form-control" id="qFrom"></div>'+
        '<div class="col-md-2"><input type="date" class="form-control" id="qTo"></div>'+
        '<div class="col-md-1"><button class="btn btn-primary w-100" id="qBtn"><i class="bi bi-search"></i></button></div>'+
      '</div></div>'+
      '<div class="card"><div class="tbl-wrap" id="regBox">'+registryTable(r[0])+'</div></div>';

      $('qBtn').onclick = function(){
        API('doc.registry',{keyword:$('qKw').value, speed:$('qSpeed').value, group_id:$('qGrp').value,
                            date_from:$('qFrom').value, date_to:$('qTo').value})
          .then(function(rows){ $('regBox').innerHTML = registryTable(rows); });
      };
      $('btnXls').onclick = function(){
       exportCSV('ทะเบียนหนังสือส่งออก', $('regBox').querySelector('table'), periodLabel($('qFrom').value, $('qTo').value));
};
      $('btnPdf').onclick = function(){
      printTable('ทะเบียนหนังสือส่งออก', $('regBox').innerHTML, periodLabel($('qFrom').value, $('qTo').value));
};

    });
  },

  /* ---------- 13. จัดการสมาชิก ---------- */
  '#/members': function(){
    Promise.all([API('user.list',{}), API('group.list',{})]).then(function(r){
      window._groups = r[1];
      $('page').innerHTML =
      '<div class="d-flex justify-content-between mb-3"><h4 class="page-title mb-0"><i class="bi bi-people-fill me-2"></i>จัดการสมาชิก</h4>'+
      '<button class="btn btn-primary" onclick="openUserForm(null)"><i class="bi bi-person-plus me-1"></i>เพิ่มสมาชิก</button></div>'+
      '<div class="card mb-3"><div class="card-body row g-2">'+
        '<div class="col-md-4"><input class="form-control" id="uKw" placeholder="🔍 ชื่อ / Username / หน่วยงาน"></div>'+
        '<div class="col-md-3"><select class="form-select" id="uGrp"><option value="">ทุกกลุ่มงาน</option>'+
          r[1].map(function(g){return '<option value="'+g.id+'">'+esc(g.name)+'</option>';}).join('')+'</select></div>'+
        '<div class="col-md-2"><select class="form-select" id="uRole"><option value="">ทุกสิทธิ์</option>'+
          '<option value="SUPER_ADMIN">Super Admin</option><option value="ADMIN">Admin</option><option value="MEMBER">Member</option></select></div>'+
        '<div class="col-md-2"><select class="form-select" id="uSt"><option value="">ทุกสถานะ</option>'+
          '<option value="ACTIVE">ใช้งาน</option><option value="SUSPENDED">ระงับ</option></select></div>'+
        '<div class="col-md-1"><button class="btn btn-primary w-100" id="uBtn"><i class="bi bi-search"></i></button></div>'+
      '</div></div><div class="card"><div class="tbl-wrap" id="usrTbl">'+userTable(r[0])+'</div></div>';
      $('uBtn').onclick = function(){
        API('user.list',{keyword:$('uKw').value, group_id:$('uGrp').value, role:$('uRole').value, status:$('uSt').value})
          .then(function(rows){ $('usrTbl').innerHTML = userTable(rows); });
      };
    });
  },

  /* ---------- 14. สังกัดสมาชิก ---------- */
  '#/groups': function(){
    API('group.list',{}).then(function(gs){
      $('page').innerHTML =
      '<div class="d-flex justify-content-between mb-3"><h4 class="page-title mb-0"><i class="bi bi-building me-2"></i>สังกัด / กลุ่มงาน</h4>'+
      '<button class="btn btn-primary" onclick="openGroupForm(null)"><i class="bi bi-plus-lg me-1"></i>เพิ่มกลุ่ม</button></div>'+
      '<div class="row g-3">'+ gs.map(function(g){
        return '<div class="col-md-6 col-xl-4"><div class="card h-100"><div class="card-body">'+
          '<div class="d-flex justify-content-between"><h5 class="fw-bold" style="color:var(--pri)">'+esc(g.name)+'</h5>'+
          '<span class="badge bg-primary">'+g.member_count+' คน</span></div>'+
          '<div class="text-muted small mb-2">ประเภท: '+esc(g.type)+'</div>'+
          '<p class="small">'+esc(g.description||'-')+'</p>'+
          '<button class="btn btn-sm btn-outline-primary" onclick=\'openGroupForm('+JSON.stringify(g)+')\'><i class="bi bi-pencil"></i> แก้ไข</button> '+
          '<button class="btn btn-sm btn-outline-danger" onclick="delGroup(\''+g.id+'\')"><i class="bi bi-trash"></i> ลบ</button>'+
        '</div></div></div>';
      }).join('') + '</div>';
    });
  },

  /* ---------- 16. รายงาน ---------- */
  '#/reports': function(){
    $('page').innerHTML =
    '<h4 class="page-title mb-3"><i class="bi bi-bar-chart-fill me-2"></i>รายงานและสถิติ</h4>'+
    '<div class="card mb-3"><div class="card-body row g-2">'+
      '<div class="col-md-4"><select class="form-select" id="rpType">'+
        '<option value="ALL">หนังสือทั้งหมด</option><option value="UNREAD">หนังสือยังไม่เปิดอ่าน</option>'+
        '<option value="PENDING">หนังสือรอดำเนินการ</option><option value="DONE">หนังสือเสร็จสิ้น</option>'+
        '<option value="BY_GROUP">แยกตามกลุ่มสังกัด</option><option value="BY_MEMBER">แยกตามสมาชิก</option>'+
        '<option value="DAILY">สถิติรายวัน</option><option value="MONTHLY">สถิติรายเดือน</option><option value="YEARLY">สถิติรายปี</option>'+
      '</select></div>'+
      '<div class="col-md-3"><input type="date" class="form-control" id="rpFrom"></div>'+
      '<div class="col-md-3"><input type="date" class="form-control" id="rpTo"></div>'+
      '<div class="col-md-2"><button class="btn btn-primary w-100" id="rpGo">แสดงรายงาน</button></div>'+
    '</div></div>'+
    '<div class="card mb-3"><div class="card-body"><canvas id="rpChart" height="90"></canvas></div></div>'+
    '<div class="card"><div class="card-header d-flex justify-content-between">ตารางข้อมูล'+
      '<span><button class="btn btn-sm btn-success" id="rpXls">Export Excel</button> '+
      '<button class="btn btn-sm btn-danger" id="rpPdf">พิมพ์ / PDF</button></span></div>'+
      '<div class="tbl-wrap" id="rpTbl"></div></div>';

    var load = function(){
      API('report.get',{type:$('rpType').value, date_from:$('rpFrom').value, date_to:$('rpTo').value})
      .then(function(d){
        $('rpTbl').innerHTML = '<table class="table table-hover table-striped mb-0"><thead><tr>'+
          d.columns.map(function(c){return '<th>'+esc(c)+'</th>';}).join('')+'</tr></thead><tbody>'+
          (d.rows.map(function(r){ return '<tr>'+r.map(function(x){return '<td>'+esc(x)+'</td>';}).join('')+'</tr>'; }).join('')
            || '<tr><td colspan="'+d.columns.length+'" class="text-center text-muted py-4">ไม่พบข้อมูล</td></tr>')+'</tbody></table>';
        if (window._rpChart) window._rpChart.destroy();
        window._rpChart = new Chart($('rpChart'), {
          type: /DAILY|MONTHLY|YEARLY/.test(d.type) ? 'line' : 'bar',
          data:{labels:d.labels, datasets:[{label:'จำนวนหนังสือ', data:d.data,
                backgroundColor:'#2563eb', borderColor:'#2563eb', tension:.3, borderRadius:5}]},
          options:{scales:{y:{beginAtZero:true, ticks:{precision:0}}}}
        });
      });
    };
    $('rpGo').onclick = load;
    $('rpXls').onclick = function(){ exportCSV('รายงาน', $('rpTbl').querySelector('table')); };
    $('rpPdf').onclick = function(){ printTable('รายงานระบบสารบรรณ', $('rpTbl').innerHTML); };
    load();
  },

  /* ---------- 17. Audit Log ---------- */
  '#/audit': function(){
    API('audit.list',{}).then(function(rows){
      $('page').innerHTML =
      '<h4 class="page-title mb-3"><i class="bi bi-clock-history me-2"></i>ประวัติการใช้งานระบบ (Audit Log)</h4>'+
      '<div class="card mb-3"><div class="card-body row g-2">'+
        '<div class="col-md-4"><input class="form-control" id="aKw" placeholder="🔍 ผู้ใช้ / การกระทำ / รายละเอียด"></div>'+
        '<div class="col-md-3"><input type="date" class="form-control" id="aFrom"></div>'+
        '<div class="col-md-3"><input type="date" class="form-control" id="aTo"></div>'+
        '<div class="col-md-2"><button class="btn btn-primary w-100" id="aBtn">ค้นหา</button></div>'+
      '</div></div><div class="card"><div class="tbl-wrap" id="aTbl">'+auditTable(rows)+'</div></div>';
      $('aBtn').onclick = function(){
        API('audit.list',{keyword:$('aKw').value, date_from:$('aFrom').value, date_to:$('aTo').value})
          .then(function(rs){ $('aTbl').innerHTML = auditTable(rs); });
      };
    });
  },

  /* ---------- ตั้งค่าระบบ ---------- */
  '#/settings': function(){
    API('settings.get',{}).then(function(s){
      $('page').innerHTML =
      '<h4 class="page-title mb-3"><i class="bi bi-gear-fill me-2"></i>ตั้งค่าระบบ</h4>'+
      '<div class="card" style="max-width:720px"><div class="card-body"><form id="frmSet" class="row g-3">'+
        '<div class="col-md-6"><label class="form-label">ชื่อระบบ</label><input class="form-control" id="stApp" value="'+esc(s.APP_NAME)+'"></div>'+
        '<div class="col-md-6"><label class="form-label">ชื่อหน่วยงาน</label><input class="form-control" id="stOrg" value="'+esc(s.ORG_NAME)+'"></div>'+
        '<div class="col-md-6"><label class="form-label">URL โลโก้</label><input class="form-control" id="stLogo" value="'+esc(s.LOGO_URL)+'"></div>'+
        '<div class="col-md-3"><label class="form-label">สีหลักของระบบ</label><input type="color" class="form-control form-control-color w-100" id="stColor" value="'+esc(s.PRIMARY_COLOR)+'"></div>'+
        '<div class="col-md-3"><label class="form-label">ขนาดไฟล์สูงสุด (MB)</label><input type="number" class="form-control" id="stMax" value="'+esc(s.MAX_FILE_MB)+'" min="1" max="50"></div>'+
        '<div class="col-12"><label class="form-label">นามสกุลไฟล์ที่อนุญาต</label><input class="form-control" id="stExt" value="'+esc(s.ALLOWED_EXT)+'">'+
          '<div class="form-text">คั่นด้วยเครื่องหมายจุลภาค เช่น pdf,doc,docx,xls,xlsx,jpg,png</div></div>'+
        '<div class="col-12 text-end"><button class="btn btn-primary"><i class="bi bi-save me-1"></i>บันทึกการตั้งค่า</button></div>'+
      '</form></div></div>';
      $('frmSet').onsubmit = function(e){
        e.preventDefault();
        API('settings.save',{APP_NAME:$('stApp').value, ORG_NAME:$('stOrg').value, LOGO_URL:$('stLogo').value,
                             PRIMARY_COLOR:$('stColor').value, MAX_FILE_MB:$('stMax').value, ALLOWED_EXT:$('stExt').value})
          .then(function(){ toast('บันทึกแล้ว ระบบจะรีโหลด','success'); setTimeout(function(){ location.reload(); },1200); })
          .catch(function(e){ toast(e.message,'error'); });
      };
    });
  }
};

/* ===================================================
 *  ตารางย่อยของฝั่ง Admin
 * =================================================== */
function registryTable(rows){
  var body = rows.map(function(r){
    return '<tr style="cursor:pointer" onclick="openDocDetail(\''+r.id+'\')">'+
      '<td class="small text-muted">'+esc(r.reg_no)+'</td><td class="fw-semibold">'+esc(r.doc_no)+'</td>'+
      '<td class="text-nowrap">'+thDate(r.doc_date)+'</td><td>'+esc(r.subject)+'</td>'+
      '<td>'+speedBadge(r.speed)+'</td><td class="text-center">'+r.total+'</td>'+
      '<td class="text-center text-success">'+r.read+'</td><td class="text-center text-danger">'+r.unread+'</td>'+
      '<td>'+badge(r.status)+'</td></tr>';
  }).join('') || '<tr><td colspan="9" class="text-center text-muted py-4">ไม่พบข้อมูล</td></tr>';
  return '<table class="table table-hover mb-0"><thead><tr><th>เลขทะเบียน</th><th>เลขที่หนังสือ</th><th>ลงวันที่</th>'+
    '<th>เรื่อง</th><th>ชั้นความเร็ว</th><th>ผู้รับ</th><th>อ่านแล้ว</th><th>ยังไม่อ่าน</th><th>สถานะ</th></tr></thead><tbody>'+body+'</tbody></table>';
}

function renderIncoming(filter){
  Promise.all([API('reply.listAdmin', filter||{}), API('group.list',{})]).then(function(r){
    var rows = r[0];
    var body = rows.map(function(x){
      var files = x.files.map(function(f){
        return '<button class="btn btn-sm btn-link p-0 me-2" onclick="event.stopPropagation();openFile(\''+f.id+'\',false)"><i class="bi bi-paperclip"></i>'+esc(f.name)+'</button>';
      }).join('') || '<span class="text-muted">-</span>';
      return '<tr><td class="text-nowrap small">'+thDateTime(x.created_at)+'</td><td>'+esc(x.user_name)+'</td>'+
        '<td>'+esc(x.group_name)+'</td><td class="fw-semibold">'+esc(x.doc_no)+'</td><td>'+esc(x.subject)+'</td>'+
        '<td>'+badge(x.status)+'</td><td class="small">'+thDateTime(x.admin_read_at)+'</td><td>'+files+'</td>'+
        '<td class="text-nowrap"><button class="btn btn-sm btn-primary" onclick=\'openReplyDetail('+JSON.stringify(x)+')\'>'+
        '<i class="bi bi-folder2-open"></i> จัดการ</button></td></tr>';
    }).join('') || '<tr><td colspan="9" class="text-center text-muted py-4">ไม่มีหนังสือเข้า</td></tr>';

    $('page').innerHTML =
    '<h4 class="page-title mb-3"><i class="bi bi-inbox-fill me-2"></i>หนังสือที่สมาชิกส่งกลับ <span class="badge bg-secondary">'+rows.length+'</span></h4>'+
    '<div class="card mb-3"><div class="card-body row g-2">'+
      '<div class="col-md-3"><input class="form-control" id="iKw" placeholder="🔍 เลขที่ / เรื่อง / ผู้ส่ง"></div>'+
      '<div class="col-md-3"><select class="form-select" id="iGrp"><option value="">ทุกกลุ่มงาน</option>'+
        r[1].map(function(g){return '<option value="'+g.id+'">'+esc(g.name)+'</option>';}).join('')+'</select></div>'+
      '<div class="col-md-2"><select class="form-select" id="iSt"><option value="">ทุกสถานะ</option>'+
        '<option value="NEW">ใหม่</option><option value="CHECKING">กำลังตรวจสอบ</option><option value="DONE">เสร็จสิ้น</option></select></div>'+
      '<div class="col-md-2"><input type="date" class="form-control" id="iFrom"></div>'+
      '<div class="col-md-2"><button class="btn btn-primary w-100" id="iBtn">ค้นหา</button></div>'+
    '</div></div>'+
    '<div class="card"><div class="tbl-wrap"><table class="table table-hover mb-0"><thead><tr>'+
    '<th>วันที่</th><th>ผู้ส่ง</th><th>กลุ่มงาน</th><th>เลขที่หนังสือ</th><th>เรื่อง</th>'+
    '<th>สถานะ</th><th>วันที่ตอบกลับ</th><th>ไฟล์แนบ</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div></div>';

    $('iBtn').onclick = function(){
      renderIncoming({keyword:$('iKw').value, group_id:$('iGrp').value, status:$('iSt').value, date_from:$('iFrom').value});
    };
  });
}

function openReplyDetail(x){
  var files = (x.files||[]).map(function(f){
    return '<div class="border rounded p-2 mb-2 d-flex justify-content-between align-items-center">'+
      '<span><i class="bi bi-file-earmark me-2"></i>'+esc(f.name)+'</span><span>'+
      '<button class="btn btn-sm btn-outline-primary me-1" onclick="openFile(\''+f.id+'\',false)">เปิด</button>'+
      '<button class="btn btn-sm btn-outline-success" onclick="openFile(\''+f.id+'\',true)">ดาวน์โหลด</button></span></div>';
  }).join('') || '<div class="text-muted">ไม่มีไฟล์แนบ</div>';

  showModal('<i class="bi bi-inbox me-2"></i>หนังสือจากสมาชิก',
    '<table class="table table-sm">'+
    '<tr><th style="width:140px">ผู้ส่ง</th><td>'+esc(x.user_name)+' ('+esc(x.group_name)+')</td></tr>'+
    '<tr><th>เลขที่หนังสือ</th><td>'+esc(x.doc_no)+'</td></tr>'+
    '<tr><th>ลงวันที่</th><td>'+thDate(x.doc_date)+'</td></tr>'+
    '<tr><th>เรื่อง</th><td class="fw-semibold">'+esc(x.subject)+'</td></tr>'+
    '<tr><th>ชั้นความเร็ว</th><td>'+speedBadge(x.speed)+'</td></tr>'+
    '<tr><th>หมายเหตุ</th><td>'+esc(x.note).replace(/\n/g,'<br>')+'</td></tr>'+
    '<tr><th>วันที่ส่ง</th><td>'+thDateTime(x.created_at)+'</td></tr></table>'+
    '<h6>ไฟล์แนบ</h6>'+files+
    '<hr><label class="form-label">ตอบกลับสมาชิก</label><textarea class="form-control" id="adNote" rows="3">'+esc(x.admin_note||'')+'</textarea>'+
    '<label class="form-label mt-3">เปลี่ยนสถานะ</label><select class="form-select" id="adSt">'+
      ['NEW','CHECKING','FORWARDED','DONE'].map(function(s){
        return '<option value="'+s+'"'+(x.status===s?' selected':'')+'>'+(STATUS_MAP[s]?STATUS_MAP[s].t:s)+'</option>';}).join('')+
    '</select>',
    '<button class="btn btn-secondary" data-bs-dismiss="modal">ปิด</button>'+
    '<button class="btn btn-outline-primary" id="btnRespond">ตอบกลับ</button>'+
    '<button class="btn btn-primary" id="btnSt">บันทึกสถานะ</button>');

  $('btnRespond').onclick = function(){
    API('reply.respond',{id:x.id, note:$('adNote').value})
      .then(function(){ toast('ส่งการตอบกลับแล้ว','success'); closeModal(); Router.go(location.hash); })
      .catch(function(e){ toast(e.message,'error'); });
  };
  $('btnSt').onclick = function(){
    API('reply.updateStatus',{id:x.id, status:$('adSt').value})
      .then(function(){ toast('อัปเดตสถานะแล้ว','success'); closeModal(); Router.go(location.hash); })
      .catch(function(e){ toast(e.message,'error'); });
  };
}

function userTable(rows){
  var body = rows.map(function(u){
    return '<tr><td>'+esc(u.code)+'</td><td class="fw-semibold">'+esc(u.fullname)+'</td>'+
      '<td>'+esc(u.position)+'</td><td>'+esc(u.affiliation)+'</td><td>'+esc(u.agency)+'</td>'+
      '<td>'+esc(u.group_name)+'</td><td>'+esc(u.phone)+'</td><td>'+esc(u.username)+'</td>'+
      '<td><span class="badge bg-'+(u.role==='MEMBER'?'secondary':'primary')+'">'+esc(u.role)+'</span></td>'+
      '<td><span class="badge bg-'+(u.status==='ACTIVE'?'success':'danger')+'">'+(u.status==='ACTIVE'?'ใช้งาน':'ระงับ')+'</span></td>'+
      '<td class="small">'+thDate(u.created_at)+'</td>'+
      '<td class="text-nowrap">'+
        '<button class="btn btn-sm btn-outline-primary" title="แก้ไข" onclick=\'openUserForm('+JSON.stringify(u)+')\'><i class="bi bi-pencil"></i></button> '+
        '<button class="btn btn-sm btn-outline-warning" title="รีเซ็ตรหัสผ่าน" onclick="resetPw(\''+u.id+'\')"><i class="bi bi-key"></i></button> '+
        '<button class="btn btn-sm btn-outline-'+(u.status==='ACTIVE'?'danger':'success')+'" title="เปิด/ระงับ" onclick="toggleUser(\''+u.id+'\',\''+(u.status==='ACTIVE'?'SUSPENDED':'ACTIVE')+'\')"><i class="bi bi-power"></i></button> '+
        '<button class="btn btn-sm btn-outline-info" title="ประวัติการใช้งาน" onclick="userLog(\''+u.id+'\')"><i class="bi bi-clock-history"></i></button> '+
        '<button class="btn btn-sm btn-outline-danger" title="ลบ" onclick="delUser(\''+u.id+'\')"><i class="bi bi-trash"></i></button>'+
      '</td></tr>';
  }).join('') || '<tr><td colspan="12" class="text-center text-muted py-4">ไม่พบสมาชิก</td></tr>';
  return '<table class="table table-hover mb-0"><thead><tr><th>รหัส</th><th>ชื่อ–สกุล</th><th>ตำแหน่ง</th><th>สังกัด</th>'+
    '<th>หน่วยงาน</th><th>กลุ่มงาน</th><th>โทรศัพท์</th><th>Username</th><th>สิทธิ์</th><th>สถานะ</th><th>สร้างเมื่อ</th><th>จัดการ</th></tr></thead>'+
    '<tbody>'+body+'</tbody></table>';
}

function openUserForm(u){
  var gs = window._groups || [];
  var isNew = !u;
  showModal((isNew?'<i class="bi bi-person-plus me-2"></i>เพิ่มสมาชิก':'<i class="bi bi-pencil me-2"></i>แก้ไขสมาชิก'),
    '<form id="frmU" class="row g-3">'+
    '<div class="col-md-4"><label class="form-label">รหัสสมาชิก</label><input class="form-control" id="uCode" value="'+esc(u?u.code:'')+'" placeholder="อัตโนมัติ"></div>'+
    '<div class="col-md-8"><label class="form-label req">ชื่อ–นามสกุล</label><input class="form-control" id="uName" value="'+esc(u?u.fullname:'')+'" required></div>'+
    '<div class="col-md-6"><label class="form-label">ตำแหน่ง</label><input class="form-control" id="uPos" value="'+esc(u?u.position:'')+'"></div>'+
    '<div class="col-md-6"><label class="form-label">สังกัด</label><select class="form-select" id="uAff">'+
      ['อบต.','อบจ.','เทศบาลตำบล','เทศบาลเมือง','สนง.กกต.จังหวัด','อื่น ๆ'].map(function(s){
        return '<option'+(u&&u.affiliation===s?' selected':'')+'>'+s+'</option>';}).join('')+'</select></div>'+
    '<div class="col-md-8"><label class="form-label">หน่วยงาน</label><input class="form-control" id="uAgency" value="'+esc(u?u.agency:'')+'"></div>'+
    '<div class="col-md-4"><label class="form-label">เบอร์โทรศัพท์</label><input class="form-control" id="uPhone" value="'+esc(u?u.phone:'')+'"></div>'+
    '<div class="col-md-6"><label class="form-label">กลุ่มงาน</label><select class="form-select" id="uGrpS"><option value="">— ไม่ระบุ —</option>'+
      gs.map(function(g){return '<option value="'+g.id+'"'+(u&&u.group_id===g.id?' selected':'')+'>'+esc(g.name)+'</option>';}).join('')+'</select></div>'+
    '<div class="col-md-6"><label class="form-label">สิทธิ์การใช้งาน</label><select class="form-select" id="uRoleS">'+
      ['MEMBER','ADMIN','SUPER_ADMIN'].map(function(s){return '<option value="'+s+'"'+(u&&u.role===s?' selected':'')+'>'+s+'</option>';}).join('')+'</select></div>'+
    (isNew ? '<div class="col-md-6"><label class="form-label req">Username</label><input class="form-control" id="uUser" required></div>'+
             '<div class="col-md-6"><label class="form-label req">Password</label><input class="form-control" id="uPass" value="Ect@2568" required></div>' : '')+
    '</form>',
    '<button class="btn btn-secondary" data-bs-dismiss="modal">ยกเลิก</button><button class="btn btn-primary" id="btnUSave">บันทึก</button>');

  $('btnUSave').onclick = function(){
    var p = {id:u?u.id:'', code:$('uCode').value, fullname:$('uName').value, position:$('uPos').value,
             affiliation:$('uAff').value, agency:$('uAgency').value, phone:$('uPhone').value,
             group_id:$('uGrpS').value, role:$('uRoleS').value};
    if (isNew){ p.username = $('uUser').value; p.password = $('uPass').value; }
    API(isNew?'user.create':'user.update', p)
      .then(function(){ toast('บันทึกสำเร็จ','success'); closeModal(); Router.go('#/members'); })
      .catch(function(e){ toast(e.message,'error'); });
  };
}
function resetPw(id){
  showModal('<i class="bi bi-key me-2"></i>รีเซ็ตรหัสผ่านสมาชิก',
    '<div class="mb-3"><label class="form-label">กำหนดรหัสผ่านใหม่</label>'+
    '<input class="form-control" id="rsPw" placeholder="เว้นว่างไว้เพื่อให้ระบบสุ่มให้">'+
    '<div class="form-text">อย่างน้อย 8 ตัวอักษร ประกอบด้วยตัวอักษรและตัวเลข</div></div>'+
    '<div class="alert alert-warning py-2 mb-0 small"><i class="bi bi-exclamation-triangle me-1"></i>'+
    'รหัสผ่านใหม่จะแสดงเพียงครั้งเดียว กรุณาบันทึกไว้ก่อนปิดหน้าต่าง</div>',
    '<button class="btn btn-secondary" data-bs-dismiss="modal">ยกเลิก</button>'+
    '<button class="btn btn-warning" id="btnRsGo">ยืนยันรีเซ็ต</button>', 'modal-md');

  $('btnRsGo').onclick = function(){
    var b = this; b.disabled = true; b.innerHTML = 'กำลังดำเนินการ...';
    API('user.resetPassword', {id: id, password: $('rsPw').value})
      .then(function(r){
        closeModal();
        setTimeout(function(){ showNewPassword(r); }, 400);
      })
      .catch(function(e){
        toast(e.message, 'error');
        b.disabled = false; b.innerHTML = 'ยืนยันรีเซ็ต';
      });
  };
}

/** หน้าต่างแสดงรหัสผ่านใหม่ พร้อมปุ่มคัดลอก */
function showNewPassword(r){
  showModal('<i class="bi bi-check-circle-fill text-success me-2"></i>รีเซ็ตรหัสผ่านสำเร็จ',
    '<table class="table table-sm mb-3">'+
      '<tr><th style="width:130px">ชื่อ–สกุล</th><td>'+esc(r.fullname)+'</td></tr>'+
      '<tr><th>Username</th><td class="fw-semibold">'+esc(r.username)+'</td></tr>'+
    '</table>'+
    '<label class="form-label fw-semibold">รหัสผ่านใหม่</label>'+
    '<div class="input-group input-group-lg mb-2">'+
      '<input class="form-control text-center fw-bold" id="npwBox" value="'+esc(r.new_password)+'" readonly '+
      'style="letter-spacing:2px;color:#0f5132;background:#d1e7dd">'+
      '<button class="btn btn-success" id="btnCopyPw"><i class="bi bi-clipboard"></i> คัดลอก</button>'+
    '</div>'+
    '<div class="alert alert-warning py-2 mb-0 small"><i class="bi bi-shield-exclamation me-1"></i>'+
    'กรุณาแจ้งรหัสผ่านนี้แก่สมาชิกผ่านช่องทางที่ปลอดภัย และให้เปลี่ยนรหัสผ่านทันทีหลังเข้าสู่ระบบ</div>',
    '<button class="btn btn-primary" data-bs-dismiss="modal">รับทราบ</button>', 'modal-md');

  $('btnCopyPw').onclick = function(){
    var box = $('npwBox');
    box.select(); box.setSelectionRange(0, 99999);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch(e){}
    if (ok) {
      this.innerHTML = '<i class="bi bi-check2"></i> คัดลอกแล้ว';
      toast('คัดลอกรหัสผ่านเรียบร้อย', 'success');
    } else {
      toast('กรุณากดคัดลอกด้วยตนเอง (Ctrl+C)', 'warn');
    }
  };
}

function toggleUser(id, st){
  API('user.setStatus',{id:id, status:st}).then(function(){ toast('อัปเดตสถานะแล้ว','success'); Router.go('#/members'); })
    .catch(function(e){ toast(e.message,'error'); });
}
function delUser(id){
  if (!confirm('ยืนยันลบสมาชิกรายนี้? (ไม่สามารถกู้คืนได้)')) return;
  API('user.delete',{id:id}).then(function(){ toast('ลบแล้ว','success'); Router.go('#/members'); })
    .catch(function(e){ toast(e.message,'error'); });
}
function userLog(id){
  API('user.history',{id:id}).then(function(rows){
    showModal('<i class="bi bi-clock-history me-2"></i>ประวัติการใช้งาน','<div class="tbl-wrap">'+auditTable(rows)+'</div>','', 'modal-xl');
  });
}
function openGroupForm(g){
  showModal(g?'แก้ไขกลุ่มงาน':'เพิ่มกลุ่มงาน',
    '<div class="mb-3"><label class="form-label req">ชื่อกลุ่ม</label><input class="form-control" id="gName" value="'+esc(g?g.name:'')+'"></div>'+
    '<div class="mb-3"><label class="form-label">ประเภทสังกัด</label><select class="form-select" id="gType">'+
      ['อบต.','อบจ.','เทศบาลตำบล','เทศบาลเมือง','อื่น ๆ'].map(function(s){
        return '<option'+(g&&g.type===s?' selected':'')+'>'+s+'</option>';}).join('')+'</select></div>'+
    '<div class="mb-3"><label class="form-label">คำอธิบาย</label><textarea class="form-control" id="gDesc" rows="3">'+esc(g?g.description:'')+'</textarea></div>',
    '<button class="btn btn-secondary" data-bs-dismiss="modal">ยกเลิก</button><button class="btn btn-primary" id="btnGSave">บันทึก</button>','modal-md');
  $('btnGSave').onclick = function(){
    API('group.save',{id:g?g.id:'', name:$('gName').value, type:$('gType').value, description:$('gDesc').value})
      .then(function(){ toast('บันทึกแล้ว','success'); closeModal(); Router.go('#/groups'); })
      .catch(function(e){ toast(e.message,'error'); });
  };
}
function delGroup(id){
  if (!confirm('ยืนยันลบกลุ่มงานนี้?')) return;
  API('group.delete',{id:id}).then(function(){ toast('ลบแล้ว','success'); Router.go('#/groups'); })
    .catch(function(e){ toast(e.message,'error'); });
}
function auditTable(rows){
  var body = rows.map(function(a){
    return '<tr><td class="text-nowrap small">'+thDateTime(a.created_at)+'</td><td>'+esc(a.username)+'</td>'+
      '<td><span class="badge bg-light text-dark">'+esc(a.action)+'</span></td><td class="small">'+esc(a.detail)+'</td></tr>';
  }).join('') || '<tr><td colspan="4" class="text-center text-muted py-4">ไม่พบข้อมูล</td></tr>';
  return '<table class="table table-hover table-sm mb-0"><thead><tr><th>วันที่/เวลา</th><th>ผู้ใช้งาน</th>'+
    '<th>การกระทำ</th><th>รายละเอียด</th></tr></thead><tbody>'+body+'</tbody></table>';
}

/* ---------- Export ---------- */
function exportCSV(name, table){
  if (!table) return;
  var csv = [];
  table.querySelectorAll('tr').forEach(function(tr){
    var row = [];
    tr.querySelectorAll('th,td').forEach(function(td){ row.push('"'+td.innerText.replace(/"/g,'""').trim()+'"'); });
    csv.push(row.join(','));
  });
  var blob = new Blob(['\uFEFF' + csv.join('\n')], {type:'text/csv;charset=utf-8;'});
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name + '_' + new Date().toISOString().substring(0,10) + '.csv';
  a.click();
}
function printTable(title, html){
  var w = window.open('', '_blank');
  w.document.write('<html><head><title>'+title+'</title>'+
    '<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">'+
    '<link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap" rel="stylesheet">'+
    '<style>*{font-family:Sarabun,sans-serif}body{padding:20px}</style></head><body>'+
    '<h4 class="text-center">'+title+'</h4><p class="text-center">'+esc(CFG.orgName)+'</p>'+html+
    '<script>window.print()<\/script></body></html>');
  w.document.close();
}

/* ---------- ส่งต่อหนังสือ ---------- */
function openForwardForm(docId){
  API('user.list',{role:'MEMBER', status:'ACTIVE'}).then(function(us){
    showModal('<i class="bi bi-share me-2"></i>ส่งต่อหนังสือ',
      '<input class="form-control mb-2" id="fwS" placeholder="🔍 ค้นหาสมาชิก">'+
      '<div class="border rounded p-2" style="max-height:340px;overflow:auto">'+
      us.map(function(u){ return '<div class="form-check fw-row" data-t="'+esc((u.fullname+u.agency).toLowerCase())+'">'+
        '<input class="form-check-input fwu" type="checkbox" value="'+u.id+'" id="f'+u.id+'">'+
        '<label class="form-check-label small" for="f'+u.id+'">'+esc(u.fullname)+' <span class="text-muted">('+esc(u.agency)+')</span></label></div>'; }).join('')+
      '</div>',
      '<button class="btn btn-secondary" data-bs-dismiss="modal">ยกเลิก</button><button class="btn btn-primary" id="btnFwGo">ส่งต่อ</button>','modal-md');
    $('fwS').oninput = function(){
      var kw = this.value.toLowerCase();
      document.querySelectorAll('.fw-row').forEach(function(r){ r.style.display = r.dataset.t.indexOf(kw)>=0?'':'none'; });
    };
    $('btnFwGo').onclick = function(){
      var ids = Array.prototype.map.call(document.querySelectorAll('.fwu:checked'), function(c){return c.value;});
      API('doc.forward',{id:docId, user_ids:ids})
        .then(function(){ toast('ส่งต่อเรียบร้อย','success'); closeModal(); Router.go(location.hash); })
        .catch(function(e){ toast(e.message,'error'); });
    };
  });
}