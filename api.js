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
 