'use strict';
/* =========================================================================
   陋巷纪年 · core/roof-detail —— 瓦垄、檐口、椽子

   原来的屋顶是两块斜板。这一版在斜板上铺瓦垄（半圆筒），
   檐口加封檐板，檐下加椽子——鼠的视线低，最容易看见的就是檐底。
   ========================================================================= */

/* 半圆筒瓦：轴沿 Z，开口朝下，单位长度 */
function tileGeo(seg) {
  const geo = new THREE.CylinderGeometry(0.5, 0.5, 1, seg || 6, 1, true, 0, Math.PI);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/* 一片瓦当：檐口的小圆头 */
function tileEndGeo() {
  const geo = new THREE.CylinderGeometry(0.5, 0.42, 0.5, 8, 1, false);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}
