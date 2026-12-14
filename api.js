/* แทนที่ API() เดิมใน core.js : เรียก Apps Script ด้วย fetch */
API = function(action, payload){
  return fetch(API_URL, {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=utf-8'},   // เลี่ยง CORS preflight
    body: JSON.stringify({action: action, payload: Object.assign({token: State.token}, payload || {})}),
    credentials: 'omit', cache: 'no-store'
  }).then(function(res){ return res.json(); })
    .then(function(r){
      if (r.ok) return r.data;
      if (/UNAUTHORIZED/.test(r.error)) Auth.forceLogout();
      throw new Error(r.error);
    });
};

/* ล้างหน้าจอทั้งหมดเมื่อออกจากระบบ ไม่ให้ข้อมูลค้าง */
(function(){
  var oldLogout = Auth.forceLogout;
  Auth.forceLogout = function(){
    clearInterval(window._bell);
    $('modal-root').innerHTML = '';
    document.querySelectorAll('.modal-backdrop').forEach(function(e){ e.remove(); });
    document.body.classList.remove('modal-open');
    document.body.removeAttribute('style');
    oldLogout();
  };
  var last = Date.now();
  ['click','keydown','mousemove','touchstart'].forEach(function(ev){
    addEventListener(ev, function(){ last = Date.now(); }, {passive: true});
  });
  setInterval(function(){
    if (State.token && Date.now() - last > IDLE_MINUTES * 60000){ last = Date.now(); Auth.logout(); }
  }, 30000);
})();

/* ===== หน้าต่างเปอร์เซ็นต์ตอนส่งหนังสือ ===== */
(function(){
  var send = API;
  function popup(files){
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:3000;background:rgba(10,25,50,.6);display:flex;align-items:center;justify-content:center;padding:20px';
    box.innerHTML = '<div class="card p-4 text-center" style="width:100%;max-width:380px" role="dialog" aria-modal="true">'+
      '<h5 class="pg-title">กำลังส่งหนังสือ...</h5>'+
      '<div class="pg-num" style="font-size:48px;font-weight:700;color:var(--pri)">0%</div>'+
      '<div class="progress" style="height:14px"><div class="progress-bar progress-bar-striped progress-bar-animated" style="width:0%"></div></div>'+
      '<div class="pg-note small text-muted mt-2">ไฟล์แนบ '+files+' ไฟล์ กรุณาอย่าปิดหน้านี้</div>'+
      '<button type="button" class="btn btn-secondary mt-3 d-none">ปิด</button></div>';
    document.body.appendChild(box);
    return box;
  }
  API = function(action, payload){
    if (action !== 'doc.send' && action !== 'reply.create') return send(action, payload);
    var files = (payload.files || []).concat(payload.extraFiles || []);
    var box = popup(files.length);
    var q = function(s){ return box.querySelector(s); };
    var show = function(n){ q('.pg-num').textContent = Math.floor(n) + '%'; q('.progress-bar').style.width = n + '%'; };
    // ประมาณเวลาจากขนาดไฟล์ : ค่อยๆ เพิ่มแต่ไม่เกิน 95% จนกว่าเซิร์ฟเวอร์ตอบว่าสำเร็จ
    var size = files.reduce(function(s, f){ return s + (f.data || '').length; }, 0);
    var expect = 4000 + size / 500, start = Date.now();
    var timer = setInterval(function(){ show(95 * (1 - Math.exp(-(Date.now() - start) / expect))); }, 150);

    return send(action, payload).then(function(result){
      clearInterval(timer);
      show(100);
      q('.pg-title').textContent = '✅ ส่งหนังสือเรียบร้อย';
      q('.pg-note').textContent = result && result.recipients ? 'ถึงผู้รับ ' + result.recipients + ' ราย' : '';
      q('.progress-bar').className = 'progress-bar bg-success';
      setTimeout(function(){ box.remove(); }, 2000);
      return result;
    }, function(err){
      clearInterval(timer);
      q('.pg-title').textContent = '❌ ส่งไม่สำเร็จ';
      q('.pg-note').textContent = err.message + ' (หากเน็ตหลุด ตรวจทะเบียนหนังสือก่อนส่งซ้ำ)';
      q('.progress-bar').className = 'progress-bar bg-danger';
      q('button').classList.remove('d-none');
      q('button').onclick = function(){ box.remove(); };
      throw err;
    });
  };
})();
