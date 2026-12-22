'use strict';
/* =========================================================================
   陋巷纪年 · data/fragments —— 碎片与说法

   蓝本：1640 京师大疫。鼠不懂「瘟疫」「朝代」「天谴」这些词，
   它只把巷子里的东西叼回窝：药方、木条、死鼠、井布、账页、洋信、纸钱、
   告示、更夫的梆子、寺里的香灰、血布、城门钥匙的泥模。

   每块碎片只带三样：谁留下的、什么味道、能支持哪种说法。
   四种说法互相打架；游戏从不确认真相，只显示来源与缺口。
   ========================================================================= */
const FRAGMENTS = [
  { id: 'f1', name: '半张药方', from: '太医院抄本', sense: '苦味', supports: ['h1'], note: '写着「戾气自口鼻入」' },
  { id: 'f2', name: '钉门的木条', from: '官差', sense: '木头味', supports: ['h1', 'h3'], note: '上面有官印' },
  { id: 'f3', name: '一只死鼠', from: '巷子', sense: '腐臭', supports: ['h2'], note: '和你长得一样' },
  { id: 'f4', name: '井口的布', from: '邻家妇人', sense: '湿布味', supports: ['h3'], note: '盖在井上，怕人打水' },
  { id: 'f5', name: '半页账', from: '粮行', sense: '纸墨味', supports: ['h2', 'h3'], note: '「鼠耗」一栏被涂掉' },
  { id: 'f6', name: '洋人的信', from: '传教士', sense: '蜡味', supports: ['h1', 'h2'], note: '画着一只老鼠和一条船' },
  { id: 'f7', name: '烧剩的纸钱', from: '街口', sense: '焦味', supports: ['h2', 'h4'], note: '有人在送瘟神' },
  { id: 'f8', name: '城墙上的告示', from: '官府', sense: '浆糊味', supports: ['h1'], note: '「九门出尸，毋得藏匿」' },
  { id: 'f9', name: '更夫的梆子', from: '更夫', sense: '木声', supports: ['h4'], note: '陈三说：敲给活人听' },
  { id: 'f10', name: '寺里的香灰', from: '寺里和尚', sense: '香火味', supports: ['h1', 'h4'], note: '有人求瘟神收手' },
  { id: 'f11', name: '血布条', from: '官差', sense: '铁腥味', supports: ['h2', 'h4'], note: '从门缝里扯出来的' },
  { id: 'f12', name: '钥匙的泥模', from: '官府', sense: '铜腥味', supports: ['h1', 'h4'], note: '开城门的，还是开仓的？' }
];

const HYPOTHESES = [
  { id: 'h1', title: '是「戾气」从口鼻进来的', need: 3, sources: ['太医院抄本', '官府', '传教士', '寺里和尚'] },
  { id: 'h2', title: '是老鼠带来的', need: 3, sources: ['巷子', '粮行', '街口', '官差'] },
  { id: 'h3', title: '是水的问题', need: 3, sources: ['邻家妇人', '粮行', '官差', '官府'] },
  { id: 'h4', title: '是天谴，瘟神在收人', need: 3, sources: ['街口', '更夫', '寺里和尚', '官差'] }
];
