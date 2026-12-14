
/* กัน CFG พังหรือไม่มีค่า — ใส่ค่าเริ่มต้นสำรองให้ครบทุก key */
if (typeof CFG === 'undefined' || !CFG) { var CFG = {}; }
CFG.prefix  = CFG.prefix  || 'ที่ ลต (กพ)';
CFG.appName = CFG.appName || 'ระบบสารบรรณรับ-ส่งหนังสือ';
CFG.orgName = CFG.orgName || 'สำนักงานคณะกรรมการการเลือกตั้งประจำจังหวัดกำแพงเพชร';
CFG.color   = CFG.color   || '#17458f';
CFG.maxMB   = CFG.maxMB   || 10;
CFG.logo    = CFG.logo    || 'https://lh3.googleusercontent.com/d/1nAFgibr8TP-e7HguZXdh5Q1VMiUKOhZT';

/* ===== ต่อด้วยโค้ดเดิม const State = ... ===== */
/* ===================================================
 *  CORE : สถานะ, การเรียก API, Router, Layout กลาง
 * =================================================== */
const State = { token: localStorage.getItem('ect_token') || '', user: null, cache: {} };

/** เรียก API ผ่าน google.script.run (ปลอดภัยกว่า fetch, ไม่มี CORS) */
function API(action, payload){
  return new Promise(function(res, rej){
    google.script.run
      .withSuccessHandler(function(r){
        if (r && r.ok) res(r.data);
        else {
          if (r && /UNAUTHORIZED/.test(r.error)) { Auth.forceLogout(); }
          rej(new Error(r ? r.error : 'ไม่ทราบสาเหตุ'));
        }
      })
      .withFailureHandler(function(e){ rej(e); })
      .api(action, Object.assign({token: State.token}, payload || {}));
  });
}

/* ---------- Utils ---------- */
function esc(s){ return String(s===null||s===undefined?'':s)
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function $(id){ return document.getElementById(id); }
/* =====================================================
 *  วันที่ภาษาไทย (พ.ศ.) — แสดงผล + ตัวเลือกวันที่
 * ===================================================== */
var TH_M_SHORT = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];

/** แยกส่วนวันที่โดยไม่ผ่าน new Date() (กันปัญหาเขตเวลาทำให้วันเลื่อน) */
function _parseISO(s){
  if (!s) return null;
  var m = String(s).match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (!m){
    var d = new Date(s);
    return isNaN(d) ? null : {y:d.getFullYear(), m:d.getMonth()+1, d:d.getDate(), h:d.getHours(), i:d.getMinutes()};
  }
  var y = +m[1]; if (y > 2400) y -= 543;
  return {y:y, m:+m[2], d:+m[3], h: m[4] !== undefined ? +m[4] : null, i: m[5] !== undefined ? +m[5] : null};
}
function thDate(s){
  var p = _parseISO(s);
  return p ? p.d + ' ' + TH_M_SHORT[p.m-1] + ' ' + (p.y + 543) : '-';
}
function thDateTime(s){
  var p = _parseISO(s);
  if (!p) return '-';
  return thDate(s) + (p.h !== null ? ' ' + ('0'+p.h).slice(-2) + ':' + ('0'+p.i).slice(-2) + ' น.' : '');
}

/**
 * ตัวเลือกวันที่ พ.ศ. (วัน / เดือน / ปี พ.ศ.)
 * - ผู้ใช้เห็นและเลือกเป็น พ.ศ.
 * - มี <input hidden id="..."> เก็บค่า ค.ศ. ไว้ส่ง server
 *   โค้ดเดิมที่อ่าน $('id').value จึงใช้งานได้ทันทีโดยไม่ต้องแก้
 */
var ThaiDate = {
  todayISO: function(){
    var d = new Date();   // ใช้เวลาเครื่อง ไม่ใช้ toISOString() ที่เป็นเวลา UTC
    return d.getFullYear() + '-' + ('0'+(d.getMonth()+1)).slice(-2) + '-' + ('0'+d.getDate()).slice(-2);
  },
  html: function(id, iso, opt){
    opt = opt || {};
    var p = _parseISO(iso) || {y:0, m:0, d:0};
    var nowY = new Date().getFullYear();
    var yFrom = Math.min(opt.yFrom || nowY - 10, p.y || nowY);
    var yTo   = Math.max(opt.yTo   || nowY + 1,  p.y || nowY);
    var sd = '<option value="">วัน</option>';
    for (var i = 1; i <= 31; i++) sd += '<option value="'+i+'"'+(i===p.d?' selected':'')+'>'+i+'</option>';
    var sm = '<option value="">เดือน</option>';
    TH_M_SHORT.forEach(function(n, k){ sm += '<option value="'+(k+1)+'"'+((k+1)===p.m?' selected':'')+'>'+n+'</option>'; });
    var sy = '<option value="">ปี พ.ศ.</option>';
    for (var y = yTo; y >= yFrom; y--) sy += '<option value="'+y+'"'+(y===p.y?' selected':'')+'>'+(y+543)+'</option>';
    var ch = ' onchange="ThaiDate.sync(\''+id+'\')"';
    var val = p.y ? p.y+'-'+('0'+p.m).slice(-2)+'-'+('0'+p.d).slice(-2) : '';
    return '<div class="input-group thd">'+
      (opt.label ? '<span class="input-group-text">'+opt.label+'</span>' : '')+
      '<select class="form-select" id="'+id+'_d"'+ch+'>'+sd+'</select>'+
      '<select class="form-select" id="'+id+'_m"'+ch+'>'+sm+'</select>'+
      '<select class="form-select" id="'+id+'_y"'+ch+'>'+sy+'</select>'+
      '<input type="hidden" id="'+id+'" value="'+val+'"></div>';
  },
  sync: function(id){
    var d = $(id+'_d').value, m = $(id+'_m').value, y = $(id+'_y').value;
    if (d && m && y){
      var last = new Date(+y, +m, 0).getDate();       // กันเลือก 31 ก.พ.
      if (+d > last){ d = last; $(id+'_d').value = last; }
      $(id).value = y + '-' + ('0'+m).slice(-2) + '-' + ('0'+d).slice(-2);
    } else {
      $(id).value = '';
    }
  }
};

function toast(msg, type){
  var c = {success:'success', error:'danger', warn:'warning', info:'primary'}[type||'info'];
  var el = document.createElement('div');
  el.className = 'toast align-items-center text-bg-'+c+' border-0 show mb-2';
  el.innerHTML = '<div class="d-flex"><div class="toast-body">'+esc(msg)+
    '</div><button class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>';
  $('toast-root').appendChild(el);
  setTimeout(function(){ el.remove(); }, 4200);
}
function showModal(title, body, footer, size){
  $('modal-root').innerHTML =
   '<div class="modal fade" id="mdl" tabindex="-1"><div class="modal-dialog '+(size||'modal-lg')+' modal-dialog-scrollable">'+
   '<div class="modal-content" style="border-radius:14px"><div class="modal-header bg-light">'+
   '<h5 class="modal-title">'+title+'</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>'+
   '<div class="modal-body">'+body+'</div>'+(footer?'<div class="modal-footer">'+footer+'</div>':'')+
   '</div></div></div>';
  var m = new bootstrap.Modal($('mdl')); m.show(); return m;
}
function closeModal(){ var m = bootstrap.Modal.getInstance($('mdl')); if(m) m.hide(); }

/** อ่านไฟล์จาก <input type=file> เป็น base64 พร้อมตรวจขนาด/ชนิด */
function readFiles(input){
  var files = Array.prototype.slice.call(input.files || []);
  var max = Number(CFG.maxMB) * 1048576;
  return Promise.all(files.map(function(f){
    if (f.size > max) throw new Error('ไฟล์ '+f.name+' เกิน '+CFG.maxMB+' MB');
    return new Promise(function(res, rej){
      var r = new FileReader();
      r.onload = function(){ res({name:f.name, mime:f.type, data:r.result.split(',')[1]}); };
      r.onerror = rej;
      r.readAsDataURL(f);
    });
  }));
}
/** ดาวน์โหลด/เปิดไฟล์ผ่าน API (ตรวจสิทธิ์ที่ server) */
function openFile(fileId, download){
  toast('กำลังเตรียมไฟล์...', 'info');
  API('file.get', {fileId: fileId}).then(function(f){
    var bin = atob(f.b64), arr = new Uint8Array(bin.length);
    for (var i=0;i<bin.length;i++) arr[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([arr], {type: f.mime}));
    var a = document.createElement('a');
    a.href = url;
    if (download) { a.download = f.name; } else { a.target = '_blank'; }
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 60000);
  }).catch(function(e){ toast(e.message, 'error'); });
}

/* ---------- Badge ---------- */
const STATUS_MAP = {
  NEW:{t:'🔵 ยังไม่เปิดอ่าน', c:'bg-primary-subtle text-primary'},
  READ:{t:'🟢 เปิดอ่านแล้ว', c:'bg-success-subtle text-success'},
  PENDING:{t:'🟡 รอดำเนินการ', c:'bg-warning-subtle text-warning-emphasis'},
  REPLIED:{t:'🟠 ส่งกลับแล้ว', c:'bg-orange text-dark', s:'background:#ffe3c2;color:#b45309'},
  CANCELLED:{t:'🔴 ยกเลิก', c:'bg-danger-subtle text-danger'},
  SENT:{t:'ส่งแล้ว', c:'bg-info-subtle text-info-emphasis'},
  PROGRESS:{t:'กำลังดำเนินการ', c:'bg-warning-subtle text-warning-emphasis'},
  DONE:{t:'✅ เสร็จสิ้น', c:'bg-success-subtle text-success'},
  CHECKING:{t:'กำลังตรวจสอบ', c:'bg-warning-subtle text-warning-emphasis'},
  FORWARDED:{t:'ส่งต่อแล้ว', c:'bg-secondary-subtle text-secondary'}
};
function badge(st){
  var m = STATUS_MAP[st] || {t:st, c:'bg-light text-dark'};
  return '<span class="badge-soft '+m.c+'" style="'+(m.s||'')+'">'+m.t+'</span>';
}
function speedBadge(sp){
  var c = {'ปกติ':'bg-secondary','ด่วน':'bg-info text-dark','ด่วนมาก':'bg-warning text-dark','ด่วนที่สุด':'bg-danger'}[sp]||'bg-secondary';
  return '<span class="badge '+c+'">'+esc(sp)+'</span>';
}

/* ===================================================
 *  AUTH + LAYOUT
 * =================================================== */
const Auth = {
  forceLogout: function(){
    State.token=''; State.user=null; localStorage.removeItem('ect_token');
    location.hash = ''; Auth.renderLogin();
  },
  logout: function(){
    API('auth.logout',{}).catch(function(){}).then(function(){ Auth.forceLogout(); });
  },
  renderLogin: function(){
    $('app').innerHTML =
    '<div class="login-bg"><div class="card login-card p-4">'+
      '<div class="text-center mb-3">'+
        (CFG.logo?'<img src="'+esc(CFG.logo)+'" class="login-logo mb-2">':'<i class="bi bi-buildings" style="font-size:52px;color:var(--pri)"></i>')+
        '<h5 class="fw-bold mb-0" style="color:var(--pri)">'+esc(CFG.appName)+'</h5>'+
        '<small class="text-muted">'+esc(CFG.orgName)+'</small>'+
      '</div>'+
      '<div id="lgErr"></div>'+
      '<form id="frmLogin">'+
        '<div class="mb-3"><label class="form-label">ชื่อผู้ใช้งาน</label>'+
          '<div class="input-group"><span class="input-group-text"><i class="bi bi-person"></i></span>'+
          '<input class="form-control" id="lgUser" autocomplete="username" required></div></div>'+
        '<div class="mb-3"><label class="form-label">รหัสผ่าน</label>'+
          '<div class="input-group"><span class="input-group-text"><i class="bi bi-lock"></i></span>'+
          '<input type="password" class="form-control" id="lgPass" autocomplete="current-password" required>'+
          '<button type="button" class="btn btn-outline-secondary" id="btnEye"><i class="bi bi-eye"></i></button></div></div>'+
        '<button class="btn btn-primary w-100 py-2 fw-semibold" id="btnLogin">'+
          '<i class="bi bi-box-arrow-in-right me-1"></i> เข้าสู่ระบบ</button>'+
      '</form>'+
      '<hr><div class="small text-muted text-center">กลุ่มงานการจัดการเลือกตั้งและการมีส่วนร่วม<br>By Phattarapong2026</b></div>'+
    '</div></div>';

    $('btnEye').onclick = function(){
      var i = $('lgPass');
      i.type = i.type === 'password' ? 'text' : 'password';
      this.innerHTML = '<i class="bi bi-eye'+(i.type==='text'?'-slash':'')+'"></i>';
    };
    $('frmLogin').onsubmit = function(ev){
      ev.preventDefault();
      var b = $('btnLogin'); b.disabled = true; b.innerHTML = 'กำลังตรวจสอบ...';
      API('auth.login', {username: $('lgUser').value, password: $('lgPass').value})
        .then(function(r){
          State.token = r.token; State.user = r.user;
          localStorage.setItem('ect_token', r.token);
          Layout.render(); Router.go(location.hash || '#/dashboard');
        })
        .catch(function(e){
          $('lgErr').innerHTML = '<div class="alert alert-danger py-2"><i class="bi bi-exclamation-triangle me-1"></i>'+esc(e.message)+'</div>';
          b.disabled = false; b.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i> เข้าสู่ระบบ';
        });
    };
  }
};

/* ---------- เมนู (ข้อ 20, 21) ---------- */
const MENU_ADMIN = [
  ['#/dashboard','bi-speedometer2','Dashboard'],
  ['#/incoming','bi-inbox-fill','หนังสือเข้า'],
  ['#/send','bi-send-fill','ส่งหนังสือ'],
  ['#/registry','bi-journals','ทะเบียนหนังสือ'],
  ['#/pending','bi-arrow-repeat','หนังสือรอดำเนินการ'],
  ['#/members','bi-people-fill','สมาชิก'],
  ['#/groups','bi-building','สังกัดสมาชิก'],
  ['#/reports','bi-bar-chart-fill','รายงาน'],
  ['#/notifications','bi-bell-fill','การแจ้งเตือน'],
  ['#/audit','bi-clock-history','ประวัติการใช้งาน'],
  ['#/settings','bi-gear-fill','ตั้งค่าระบบ']
];
const MENU_MEMBER = [
  ['#/dashboard','bi-house-door-fill','Dashboard'],
  ['#/received','bi-inbox-fill','หนังสือที่ได้รับ'],
  ['#/unread','bi-envelope-fill','ยังไม่ได้อ่าน'],
  ['#/mypending','bi-pencil-square','รอดำเนินการ'],
  ['#/sentback','bi-reply-fill','หนังสือที่ส่งกลับ'],
  ['#/history','bi-journals','ประวัติหนังสือ'],
  ['#/notifications','bi-bell-fill','การแจ้งเตือน'],
  ['#/profile','bi-person-circle','โปรไฟล์'],
  ['#/password','bi-shield-lock','เปลี่ยนรหัสผ่าน']
];

const Layout = {
  isAdmin: function(){ return State.user && (State.user.role==='ADMIN' || State.user.role==='SUPER_ADMIN'); },
  render: function(){
    var menu = Layout.isAdmin() ? MENU_ADMIN : MENU_MEMBER;
    var links = menu.map(function(m){
      return '<a href="'+m[0]+'" data-route="'+m[0]+'"><i class="bi '+m[1]+'"></i> '+m[2]+'</a>';
    }).join('');
    if (Layout.isAdmin()) links += '<a href="#/profile"><i class="bi bi-person-circle"></i> โปรไฟล์</a>'+
                                   '<a href="#/password"><i class="bi bi-shield-lock"></i> เปลี่ยนรหัสผ่าน</a>';

    $('app').innerHTML =
    '<nav class="sidebar" id="sb">'+
      '<div class="brand d-flex align-items-center gap-2">'+
        (CFG.logo?'<img src="'+esc(CFG.logo)+'" style="width:38px">':'<i class="bi bi-buildings fs-3"></i>')+
        '<div><div class="fw-bold" style="font-size:15px">e-Saraban</div>'+
        '<small style="font-size:11.5px;opacity:.8">สนง.กกต.กำแพงเพชร</small></div></div>'+
      '<div class="py-2">'+links+
      '<a href="#" id="lnkLogout" class="mt-2 text-warning"><i class="bi bi-box-arrow-right"></i> ออกจากระบบ</a></div>'+
    '</nav>'+
    '<div class="main">'+
      '<div class="topbar">'+
        '<button class="btn btn-light d-lg-none" id="btnBurger"><i class="bi bi-list"></i></button>'+
        '<div class="fw-semibold d-none d-md-block" style="color:var(--pri)">'+esc(CFG.orgName)+'</div>'+
        '<div class="ms-auto d-flex align-items-center gap-2">'+
          '<div class="dropdown"><button class="btn btn-light position-relative" data-bs-toggle="dropdown" id="btnBell">'+
            '<i class="bi bi-bell fs-5"></i>'+
            '<span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger d-none" id="bellCount">0</span>'+
          '</button><div class="dropdown-menu dropdown-menu-end p-0" style="width:340px;max-height:420px;overflow:auto" id="bellBox"></div></div>'+
          '<div class="dropdown"><button class="btn btn-light d-flex align-items-center gap-2" data-bs-toggle="dropdown">'+
            '<i class="bi bi-person-circle fs-5"></i><span class="d-none d-sm-inline">'+esc(State.user.fullname)+'</span></button>'+
            '<ul class="dropdown-menu dropdown-menu-end">'+
              '<li class="px-3 py-1 small text-muted">'+esc(State.user.position||'-')+'</li><li><hr class="dropdown-divider"></li>'+
              '<li><a class="dropdown-item" href="#/profile"><i class="bi bi-person me-2"></i>โปรไฟล์</a></li>'+
              '<li><a class="dropdown-item" href="#/password"><i class="bi bi-shield-lock me-2"></i>เปลี่ยนรหัสผ่าน</a></li>'+
              '<li><a class="dropdown-item text-danger" href="#" id="lnkLogout2"><i class="bi bi-box-arrow-right me-2"></i>ออกจากระบบ</a></li>'+
            '</ul></div>'+
        '</div></div>'+
      '<div class="content" id="page"></div>'+
    '</div>';

    $('btnBurger').onclick = function(){ $('sb').classList.toggle('show'); };
    $('lnkLogout').onclick = $('lnkLogout2').onclick = function(e){ e.preventDefault(); Auth.logout(); };
    $('btnBell').onclick = Layout.loadBell;
    Layout.pollBell();
  },
  active: function(hash){
    document.querySelectorAll('.sidebar a').forEach(function(a){
      a.classList.toggle('active', a.getAttribute('data-route') === hash);
    });
    if (window.innerWidth < 992) $('sb').classList.remove('show');
  },
  pollBell: function(){
    var run = function(){
      if (!State.token) return;
      API('noti.count',{}).then(function(c){
        var b = $('bellCount'); if(!b) return;
        var n = c.noti;
        b.textContent = n > 99 ? '99+' : n;
        b.classList.toggle('d-none', n === 0);
      }).catch(function(){});
    };
    run(); clearInterval(window._bell); window._bell = setInterval(run, 60000);
  },
  loadBell: function(){
    $('bellBox').innerHTML = '<div class="p-3 text-center text-muted">กำลังโหลด...</div>';
    API('noti.list',{}).then(function(list){
      var h = '<div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">'+
              '<b>การแจ้งเตือน</b><a href="#" id="naAll" class="small">อ่านทั้งหมด</a></div>';
      if (!list.length) h += '<div class="p-4 text-center text-muted">ไม่มีการแจ้งเตือน</div>';
      list.slice(0,20).forEach(function(n){
        h += '<div class="noti-item '+(n.is_read!=='Y'?'unread':'')+'" data-id="'+n.id+'" data-link="'+esc(n.link)+'">'+
             '<div class="fw-semibold small">'+esc(n.title)+'</div>'+
             '<div class="small text-muted">'+esc(n.message)+'</div>'+
             '<div class="text-muted" style="font-size:11.5px">'+thDateTime(n.created_at)+'</div></div>';
      });
      $('bellBox').innerHTML = h;
      $('bellBox').querySelectorAll('.noti-item').forEach(function(el){
        el.onclick = function(){
          API('noti.read',{id: el.dataset.id}).then(Layout.pollBell);
          if (el.dataset.link) location.hash = el.dataset.link;
        };
      });
      var a = $('naAll');
      if (a) a.onclick = function(e){ e.preventDefault(); API('noti.readAll',{}).then(function(){ Layout.loadBell(); Layout.pollBell(); }); };
    });
  }
};

/* ===================================================
 *  ROUTER : ตรวจสิทธิ์ก่อนเข้าทุกหน้า
 * =================================================== */
const Router = {
  go: function(hash){
    if (!State.user) return;
    hash = hash || '#/dashboard';
    var admin = Layout.isAdmin();
    var table = admin ? PAGES_ADMIN : PAGES_MEMBER;
    var fn = table[hash] || PAGES_COMMON[hash];

    if (!fn){
      // กันสมาชิกเข้าหน้า Admin
      if (!admin && PAGES_ADMIN[hash]){
        $('page').innerHTML = '<div class="alert alert-danger"><i class="bi bi-shield-x me-2"></i>คุณไม่มีสิทธิ์เข้าถึงหน้านี้</div>';
        return;
      }
      hash = '#/dashboard'; fn = table[hash];
    }
    Layout.active(hash);
    $('page').innerHTML = '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>';
    try { fn(); } catch(e){ $('page').innerHTML = '<div class="alert alert-danger">'+esc(e.message)+'</div>'; }
  }
};
window.addEventListener('hashchange', function(){ Router.go(location.hash); });

/* ===================================================
 *  BOOT
 * =================================================== */
const Boot = {
  start: function(){
    document.documentElement.style.setProperty('--pri', CFG.color || '#17458f');
    if (!State.token) return Auth.renderLogin();
    API('auth.me', {}).then(function(u){
      State.user = u; Layout.render(); Router.go(location.hash || '#/dashboard');
    }).catch(function(){ Auth.renderLogin(); });
  }
};

/* ===================================================
 *  หน้าร่วม : Profile / Password / Notifications / รายละเอียดหนังสือ
 * =================================================== */
const PAGES_COMMON = {
  '#/profile': function(){
    var u = State.user;
    $('page').innerHTML =
    '<h4 class="page-title mb-3"><i class="bi bi-person-circle me-2"></i>โปรไฟล์ของฉัน</h4>'+
    '<div class="card"><div class="card-body"><form id="frmPf" class="row g-3">'+
      '<div class="col-md-4"><label class="form-label">รหัสสมาชิก</label><input class="form-control" value="'+esc(u.code)+'" disabled></div>'+
      '<div class="col-md-4"><label class="form-label">Username</label><input class="form-control" value="'+esc(u.username)+'" disabled></div>'+
      '<div class="col-md-4"><label class="form-label">สิทธิ์การใช้งาน</label><input class="form-control" value="'+esc(u.role)+'" disabled></div>'+
      '<div class="col-md-6"><label class="form-label req">ชื่อ–นามสกุล</label><input class="form-control" id="pfName" value="'+esc(u.fullname)+'" required></div>'+
      '<div class="col-md-6"><label class="form-label">ตำแหน่ง</label><input class="form-control" id="pfPos" value="'+esc(u.position)+'"></div>'+
      '<div class="col-md-4"><label class="form-label">สังกัด</label><input class="form-control" value="'+esc(u.affiliation)+'" disabled></div>'+
      '<div class="col-md-5"><label class="form-label">หน่วยงาน</label><input class="form-control" id="pfAgency" value="'+esc(u.agency)+'"></div>'+
      '<div class="col-md-3"><label class="form-label">เบอร์โทรศัพท์</label><input class="form-control" id="pfPhone" value="'+esc(u.phone)+'"></div>'+
      '<div class="col-12 text-end"><button class="btn btn-primary"><i class="bi bi-save me-1"></i>บันทึก</button></div>'+
    '</form></div></div>';
    $('frmPf').onsubmit = function(e){
      e.preventDefault();
      API('auth.updateProfile',{fullname:$('pfName').value, position:$('pfPos').value,
                                agency:$('pfAgency').value, phone:$('pfPhone').value})
        .then(function(u2){ State.user = u2; toast('บันทึกข้อมูลเรียบร้อย','success'); })
        .catch(function(e){ toast(e.message,'error'); });
    };
  },

  '#/password': function(){
    $('page').innerHTML =
    '<h4 class="page-title mb-3"><i class="bi bi-shield-lock me-2"></i>เปลี่ยนรหัสผ่าน</h4>'+
    '<div class="card" style="max-width:520px"><div class="card-body"><form id="frmPw">'+
      '<div class="mb-3"><label class="form-label req">รหัสผ่านเดิม</label><input type="password" class="form-control" id="pwOld" required></div>'+
      '<div class="mb-3"><label class="form-label req">รหัสผ่านใหม่</label><input type="password" class="form-control" id="pwNew" required>'+
      '<div class="form-text">อย่างน้อย 8 ตัวอักษร ประกอบด้วยตัวอักษรและตัวเลข</div></div>'+
      '<div class="mb-3"><label class="form-label req">ยืนยันรหัสผ่านใหม่</label><input type="password" class="form-control" id="pwCf" required></div>'+
      '<button class="btn btn-primary w-100">บันทึกรหัสผ่านใหม่</button>'+
    '</form></div></div>';
    $('frmPw').onsubmit = function(e){
      e.preventDefault();
      if ($('pwNew').value !== $('pwCf').value) return toast('รหัสผ่านใหม่ไม่ตรงกัน','error');
      API('auth.changePassword',{old_password:$('pwOld').value, new_password:$('pwNew').value})
        .then(function(){ toast('เปลี่ยนรหัสผ่านสำเร็จ กรุณาเข้าสู่ระบบใหม่','success'); setTimeout(Auth.logout, 1500); })
        .catch(function(e){ toast(e.message,'error'); });
    };
  },

  '#/notifications': function(){
    API('noti.list',{}).then(function(list){
      var rows = list.map(function(n){
        return '<tr class="'+(n.is_read!=='Y'?'table-primary':'')+'"><td style="width:170px">'+thDateTime(n.created_at)+'</td>'+
               '<td><b>'+esc(n.title)+'</b><br><span class="text-muted small">'+esc(n.message)+'</span></td>'+
               '<td style="width:120px">'+(n.link?'<a class="btn btn-sm btn-outline-primary" href="'+esc(n.link)+'">เปิดดู</a>':'')+'</td></tr>';
      }).join('') || '<tr><td colspan="3" class="text-center text-muted py-4">ไม่มีการแจ้งเตือน</td></tr>';
      $('page').innerHTML =
        '<div class="d-flex justify-content-between align-items-center mb-3">'+
        '<h4 class="page-title mb-0"><i class="bi bi-bell me-2"></i>การแจ้งเตือน</h4>'+
        '<button class="btn btn-outline-secondary btn-sm" id="btnReadAll">ทำเครื่องหมายอ่านทั้งหมด</button></div>'+
        '<div class="card"><div class="tbl-wrap"><table class="table table-hover mb-0"><tbody>'+rows+'</tbody></table></div></div>';
      $('btnReadAll').onclick = function(){ API('noti.readAll',{}).then(function(){ Layout.pollBell(); Router.go('#/notifications'); }); };
    });
  }
};

/* ---------- Modal รายละเอียดหนังสือ (ใช้ร่วม Admin/Member) ---------- */
function openDocDetail(docId){
  API('doc.detail',{id:docId}).then(function(r){
    var d = r.doc, isAdmin = Layout.isAdmin();
    var files = r.files.map(function(f){
      return '<div class="d-flex align-items-center justify-content-between border rounded p-2 mb-2">'+
        '<div><i class="bi bi-file-earmark-text text-danger me-2"></i>'+esc(f.name)+
        ' <span class="text-muted small">('+Math.round(f.size/1024)+' KB)</span></div><div>'+
        '<button class="btn btn-sm btn-outline-primary me-1" onclick="openFile(\''+f.id+'\',false)"><i class="bi bi-eye"></i> เปิด</button>'+
        '<button class="btn btn-sm btn-outline-success" onclick="openFile(\''+f.id+'\',true)"><i class="bi bi-download"></i> ดาวน์โหลด</button>'+
        '</div></div>';
    }).join('') || '<div class="text-muted">ไม่มีไฟล์แนบ</div>';

    var tl = r.timeline.map(function(t){
      return '<li><div class="fw-semibold">'+esc(ACTION_TH(t.action))+'</div>'+
             '<div class="small text-muted">'+esc(t.detail)+'</div>'+
             '<div class="tl-time"><i class="bi bi-person me-1"></i>'+esc(t.actor_name)+' • '+thDateTime(t.created_at)+'</div></li>';
    }).join('');

    var recipTable = isAdmin ?
      '<h6 class="mt-4">ผู้รับหนังสือ ('+r.recipients.length+' ราย)</h6><div class="tbl-wrap"><table class="table table-sm table-bordered">'+
      '<thead><tr><th>ชื่อ–สกุล</th><th>หน่วยงาน</th><th>สถานะ</th><th>เปิดอ่าน</th><th>รับทราบ</th></tr></thead><tbody>'+
      r.recipients.map(function(x){ return '<tr><td>'+esc(x.name)+'</td><td>'+esc(x.agency)+'</td><td>'+badge(x.status)+
        '</td><td class="small">'+thDateTime(x.read_at)+'</td><td class="small">'+thDateTime(x.ack_at)+'</td></tr>'; }).join('')+
      '</tbody></table></div>' : '';

    var body =
      '<div class="row g-3">'+
      '<div class="col-md-7">'+
        '<table class="table table-sm">'+
        '<tr><th style="width:135px">เลขทะเบียน</th><td>'+esc(d.reg_no)+'</td></tr>'+
        '<tr><th>เลขที่หนังสือ</th><td class="fw-semibold">'+esc(d.doc_no)+'</td></tr>'+
        '<tr><th>ลงวันที่</th><td>'+thDate(d.doc_date)+'</td></tr>'+
        '<tr><th>เรื่อง</th><td class="fw-semibold">'+esc(d.subject)+'</td></tr>'+
        '<tr><th>ประเภท</th><td>'+esc(d.doc_type)+'</td></tr>'+
        '<tr><th>ชั้นความเร็ว</th><td>'+speedBadge(d.speed)+'</td></tr>'+
        '<tr><th>ชั้นความลับ</th><td>'+esc(d.secret)+'</td></tr>'+
        '<tr><th>ผู้ส่ง</th><td>'+esc(d.sender_name)+'</td></tr>'+
        '<tr><th>วันที่ส่ง</th><td>'+thDateTime(d.created_at)+'</td></tr>'+
        '<tr><th>รายละเอียด</th><td>'+esc(d.detail).replace(/\n/g,'<br>')+'</td></tr>'+
        '</table>'+
        '<h6 class="mt-3">เอกสารแนบ</h6>'+files+ recipTable +
      '</div>'+
      '<div class="col-md-5"><h6>ติดตามสถานะ (Timeline)</h6><ul class="tl">'+tl+'</ul></div>'+
      '</div>';

    var footer = '<button class="btn btn-secondary" data-bs-dismiss="modal">ปิด</button>';
    if (!isAdmin){
      if (r.my && r.my.status !== 'PENDING' && r.my.status !== 'REPLIED')
        footer = '<button class="btn btn-success" id="btnAck"><i class="bi bi-check2-circle me-1"></i>รับทราบ</button>' + footer;
      footer = '<button class="btn btn-warning" id="btnReply"><i class="bi bi-reply me-1"></i>ส่งกลับผู้ดูแล</button>' + footer;
    } else {
      footer = '<button class="btn btn-outline-primary" id="btnFwd"><i class="bi bi-share me-1"></i>ส่งต่อ</button>'+
               '<button class="btn btn-success" id="btnDone"><i class="bi bi-check2-all me-1"></i>ปิดงาน</button>' + footer;
    }

    showModal('<i class="bi bi-file-earmark-text me-2"></i>รายละเอียดหนังสือ', body, footer, 'modal-xl');

    if (!Layout.isAdmin()) API('doc.markRead',{id:docId}).then(Layout.pollBell);
    if ($('btnAck')) $('btnAck').onclick = function(){
      API('doc.ack',{id:docId}).then(function(){ toast('บันทึกการรับทราบแล้ว','success'); closeModal(); Router.go(location.hash); });
    };
    if ($('btnReply')) $('btnReply').onclick = function(){ closeModal(); setTimeout(function(){ openReplyForm(d); }, 400); };
    if ($('btnDone')) $('btnDone').onclick = function(){
      API('doc.updateStatus',{id:docId, status:'DONE'}).then(function(){ toast('ปิดงานเรียบร้อย','success'); closeModal(); Router.go(location.hash); });
    };
    if ($('btnFwd')) $('btnFwd').onclick = function(){ closeModal(); setTimeout(function(){ openForwardForm(docId); }, 400); };
  }).catch(function(e){ toast(e.message,'error'); });
}

function ACTION_TH(a){
  return {SEND:'ส่งหนังสือ', READ:'สมาชิกเปิดอ่าน', ACK:'สมาชิกกดรับทราบ', REPLY:'สมาชิกส่งกลับผู้ดูแล',
          ADMIN_CHECK:'ผู้ดูแลตรวจสอบ', ADMIN_REPLY:'ผู้ดูแลตอบกลับ', FORWARD:'ส่งต่อหนังสือ',
          STATUS:'เปลี่ยนสถานะ'}[a] || a;
}