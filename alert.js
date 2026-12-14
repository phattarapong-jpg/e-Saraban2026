/* เสียงเตือนหนังสือเข้าใหม่ : ใช้ noti.list เดิม ตรวจทุก 20 วินาที */
(function(){
  var ctx, enabled = true, busy = false;
  var INCOMING = /มีหนังสือราชการใหม่|มีหนังสือส่งต่อ|ส่งหนังสือกลับ/;

  function unlock(){   // เบราว์เซอร์ให้เล่นเสียงได้หลังผู้ใช้คลิกหรือกดปุ่มแล้ว
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    return ctx.resume();
  }
  function play(){
    [880, 1100, 1320, 880, 1100, 1320].forEach(function(freq, i){
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.22;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.4, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.2);
    });
  }
  function beep(){
    if (!enabled) return;
    if (!ctx || ctx.state !== 'running') { toast('คลิกที่หน้าเว็บ 1 ครั้งเพื่อเปิดเสียง', 'warn'); return; }
    play();
  }
  function check(){
    if (busy || !State.token || !State.user) return;
    busy = true;
    var key = 'ect_seen_' + State.user.id;
    API('noti.list', {}).then(function(list){
      var ids = list.filter(function(n){ return INCOMING.test(n.title); }).map(function(n){ return n.id; });
      var seen = JSON.parse(localStorage.getItem(key) || 'null');
      localStorage.setItem(key, JSON.stringify(ids));
      if (!seen || !ids.some(function(id){ return seen.indexOf(id) < 0; })) return;
      beep();
      toast('📩 มีหนังสือเข้าใหม่', 'warn');
      Layout.pollBell();
      var pages = ['#/dashboard','#/incoming','#/received','#/unread'];
      if (pages.indexOf(location.hash) >= 0 && !document.querySelector('.modal.show')) Router.go(location.hash);
    }).catch(function(e){ console.warn('ตรวจหนังสือใหม่ไม่สำเร็จ', e); })
      .then(function(){ busy = false; });
  }
  ['click','keydown','touchstart'].forEach(function(ev){ document.addEventListener(ev, unlock, true); });
  $('btnSound').onclick = function(){
    enabled = !enabled;
    this.textContent = enabled ? '🔊 เสียงเตือน: เปิด' : '🔇 เสียงเตือน: ปิด';
    if (enabled) unlock().then(play);
  };
  setInterval(check, 20000);
  setTimeout(check, 2000);
})();
