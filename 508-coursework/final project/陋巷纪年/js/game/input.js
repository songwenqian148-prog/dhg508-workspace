'use strict';
/* =========================================================================
   陋巷纪年 · game/input —— 键鼠输入、暂停、UI 按钮绑定
   ========================================================================= */
function bindInput() {
  window.addEventListener('keydown', function (e) {
    if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) >= 0) e.preventDefault();
    keys[e.code] = true;
    if (state === 'title') {
      if (e.code === 'Enter' || e.code === 'Space') startGame(0);
      return;
    }
    if (state === 'observe') {
      if (e.code === 'Space' || e.code === 'KeyQ' || e.code === 'Escape') UI.closeObserve();
      return;
    }
    if (state === 'mutation') {
      if (e.code === 'Digit1') UI.pickMutation(0);
      else if (e.code === 'Digit2') UI.pickMutation(1);
      else if (e.code === 'Digit3') UI.pickMutation(2);
      return;
    }
    if (state === 'codex') {
      if (e.code === 'Tab' || e.code === 'Escape') UI.toggleCodex(false);
      return;
    }
    if (e.code === 'Escape') { togglePause(); return; }
    if (e.code === 'Tab') { if (state === 'play' || state === 'dead' || state === 'paused') { UI.toggleCodex(true); state = 'codex'; } return; }
    if (state !== 'play' || paused) return;
    if (e.code === 'KeyE') wantAct = true;
    else if (e.code === 'KeyF') doEat();
    else if (e.code === 'KeyB') doBuild();
    else if (e.code === 'KeyH') toggleHide();
    else if (e.code === 'KeyR') dropBait();
    else if (e.code === 'KeyC') callPartner();
    else if (e.code === 'KeyQ') tryObserve();
    else if (e.code === 'KeyG') { if (typeof toggleBoard === 'function') toggleBoard(); }
  else if (e.code === 'KeyM') tryMigrate();
    else if (e.code === 'KeyV') toggleFirstPerson();
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  window.addEventListener('blur', function () { keys = {}; });
  const cv = renderer.domElement;
  cv.addEventListener('mousedown', function () { dragging = true; AudioSys.ensure(); });
  window.addEventListener('mouseup', function () { dragging = false; });
  window.addEventListener('mousemove', function (e) {
    if (!dragging) return;
    if (state !== 'play' && state !== 'title') return;
    camAz -= e.movementX * 0.005;
    camPitch = clamp(camPitch + e.movementY * 0.003, 0.42, 1.24);
  });
  window.addEventListener('wheel', function (e) {
    camDist = clamp(camDist + e.deltaY * 0.012, 4.6, 16);
  }, { passive: true });
  window.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}
function togglePause() {
  if (state === 'play') { paused = true; state = 'paused'; UI.showPause(true); }
  else if (state === 'paused') { paused = false; state = 'play'; UI.showPause(false); }
}
function bindUI() {
  $('startBtn').addEventListener('click', function () { startGame(0); });
  $('resumeBtn').addEventListener('click', function () { if (state === 'paused') togglePause(); });
  $('restartBtn').addEventListener('click', function () { location.reload(); });
  $('inhBtn').addEventListener('click', doInherit);
  $('overBtn').addEventListener('click', function () { location.reload(); });
  UI.bind();
}

/* =========================================================================
   启动
   ========================================================================= */
