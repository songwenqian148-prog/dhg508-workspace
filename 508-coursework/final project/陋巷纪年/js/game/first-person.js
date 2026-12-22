'use strict';
/* =========================================================================
   陋巷纪年 · game/first-person —— 第一视角（鼠的眼睛）

   视角贴地：相机在鼠的眼睛高度（离地约 8–10 厘米），看出去的东西都比人矮。
   按 V 切换；切到第一视角时把鼠的模型藏起来，免得看见自己的后脑勺。
   ========================================================================= */
let firstPerson = false;
let fpBob = 0;

function toggleFirstPerson() {
  firstPerson = !firstPerson;
  if (player && player.rig && player.rig.g) player.rig.g.visible = !firstPerson;
  const vig = document.getElementById('fpVignette');
  if (vig) vig.classList.toggle('on', firstPerson);
  if (typeof toast === 'function') {
    toast(firstPerson ? '第一视角：这是鼠的高度' : '第三视角：看着这只鼠', 'good');
  }
  if (typeof UI !== 'undefined' && UI.updateHUD) UI.updateHUD();
}

/* 第一视角的相机：位置=鼠眼，朝向由 camAz/camPitch 映射成接近水平 */
function applyFirstPersonCamera(tx, ty, tz, dt) {
  const moving = !!(player && (player.moving || player.vx || player.vz));
  fpBob += dt * (moving ? 11 : 2.2);
  const bob = moving ? Math.sin(fpBob) * 0.006 : Math.sin(fpBob) * 0.0016;
  const eye = GROUND_Y + 0.085 + bob;
  // camPitch 原本是「相机高于目标的角度」，第一视角里换算成俯仰，并夹住范围
  const pitch = clamp((camPitch - 0.95) * 0.7, -0.52, 0.28);
  const fx = -Math.sin(camAz) * Math.cos(pitch);
  const fz = -Math.cos(camAz) * Math.cos(pitch);
  const fy = -Math.sin(pitch);
  camera.position.set(tx, eye, tz);
  camera.lookAt(tx + fx, eye + fy, tz + fz);
  camPos.x = camera.position.x;
  camPos.y = camera.position.y;
  camPos.z = camera.position.z;
  updateSunlight(tx, tz);
}
