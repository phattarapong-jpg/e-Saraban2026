/* เสียงเตือนหนังสือเข้าใหม่ (ตรวจทุก 30 วินาที) */
(function(){
  var ctx, enabled = true, busy = false;
  function unlock(){   // เบราว์เซอร์ให้เล่นเสียงได้หลังผู้ใช้คลิกแล้วเท่านั้น
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
  }
  function beep(){
    if (!enabled || !ctx) return;
    [880, 1100, 1320, 880, 1100, 1320].forEach(function(freq, i){
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.22;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.2);
    });
  }
  function check(){
    if (busy || !State.token || !State.user) return;
    busy = true;
    var key = 'ect_last_' + State.user.id;
    API('noti.count', {}).then(function(c){
      var prev = localStorage.getItem(key), latest = c.latest || '';
      localStorage.setItem(key, latest);
      if (prev === null || latest <= prev) return;
      beep();
      toast('📩 มีหนังสือเข้าใหม่', 'warn');
      Layout.pollBell();
      var lists = ['#/dashboard','#/incoming','#/received','#/unread'];
      if (lists.indexOf(location.hash) >= 0 && !document.querySelector('.modal.show')) Router.go(location.hash);
    }).catch(function(){}).then(function(){ busy = false; });
  }
  document.addEventListener('click', unlock);
  $('btnSound').onclick = function(){
    enabled = !enabled;
    this.textContent = enabled ? '🔊 เสียงเตือน: เปิด' : '🔇 เสียงเตือน: ปิด';
    unlock(); beep();
  };
  setInterval(check, 30000);
  setTimeout(check, 3000);
})();
 