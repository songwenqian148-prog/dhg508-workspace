'use strict';
/* =========================================================================
   陋巷纪年 · ui/codex —— 史册：鼠目观史 / 鼠账 / 基因 / 族谱 / 亮物 / 成就
   ========================================================================= */
(function () {
  const els = UI.els, S = UI.s;
  function toggleCodex(open) {
    if (open) {
      if (state !== 'codex') S.codexPrev = state;
      state = 'codex';
      els.codex.style.display = 'flex';
      renderCodex();
    } else {
      els.codex.style.display = 'none';
      if (state === 'codex') state = S.codexPrev || 'play';
    }
  }

  function renderCodex() {
    if (!els.codexBody) return;
    let html = '';
    if (S.codexTab === 'hist') {
      html += '<h3>一章 · 四段鼠目所见</h3>';
      html += '<div class="timeline">' + ERAS.map(function (e, i) {
        return '<div class="' + (i === eraIdx ? 'on' : '') + '">' + e.year + '<br>' + e.name + '</div>';
      }).join('') + '</div>';
      ERAS.forEach(function (e) {
        html += '<h3>一章 · ' + e.name + '（' + e.sub + '）</h3>';
        e.events.forEach(function (ev) {
          const got = witnessed.indexOf(ev.id) >= 0;
          html += '<div class="evtRow' + (got ? '' : ' lock') + '">';
          html += '<div class="eh"><span>' + (got ? (ev.ratName || ev.title) : '？？？') + '</span><em>' + ev.when + (got ? ' ｜ 人类史称：' + ev.title : '') + '</em></div>';
          if (got) {
            html += '<div class="ep">' + ev.pov + '</div>';
            html += '<div class="ef">人类史实　' + ev.fact + '</div>';
          } else {
            html += '<div class="ep">尚未亲眼看见。靠近金色的「史」标记，按 Q 观察。</div>';
          }
          html += '</div>';
        });
      });
    } else if (S.codexTab === 'ledger') {
      html += '<h3>鼠账 · 你做过的事，和它后来的样子</h3>';
      html += '<div class="statSmall">老鼠不判断对错。它只是饿了、冷了、怕了、想活下去。下面只记录发生过什么，不评价。</div>';
      html += '<div class="ledgerGrid">';
      const cells = [
        { k: '被你们啃掉的粮', v: Math.floor(impact.grain), u: '份' },
        { k: '跟着你们走的病', v: Math.floor(impact.plague), u: '刻' },
        { k: '被你们踩脏的水', v: Math.floor(impact.water), u: '刻' },
        { k: '墙根下掏的洞', v: impact.holes, u: '个' },
        { k: '巷子里的疫气', v: Math.floor(plague), u: '%' },
        { k: '巷子里还剩的人', v: humans.length, u: '个' }
      ];
      cells.forEach(function (c) {
        html += '<div class="ledgerCell"><div class="k">' + c.k + '</div><div class="v">' + c.v + '<span class="u"> ' + c.u + '</span></div></div>';
      });
      html += '</div>';
      html += '<h3>巷中回声</h3>';
      if (!echoL.length) {
        html += '<div class="statSmall">还没有。你还没有偷到让人类在意的程度，也没有把什么病带进这条巷子。<br>继续活下去，总会有的。</div>';
      } else {
        echoL.forEach(function (e) {
          html += '<div class="echoRow"><em>[' + e.y + ']</em>' + e.txt + '</div>';
        });
      }
      html += '<h3>你们不知道的事</h3>';
      html += '<div class="statSmall">这些事发生在你们没去过的地方，或者发生在你们走了以后。老鼠不知道，人记下来了。</div>';
      if (typeof unseenL === 'undefined' || !unseenL.length) {
        html += '<div class="statSmall">还没有。你们只是活着，还看不出巷子外头起了什么变化。</div>';
      } else {
        unseenL.forEach(function (e) {
          html += '<div class="echoRow"><em>[' + e.y + ']</em>' + e.txt + '</div>';
        });
      }
      html += '<h3>同一时期的其他住户</h3>';
      html += '<div class="statSmall">这条巷子里不只住鼠。人和鼠闹出来的事，也落在别的动物和草木身上——它们不会跑，也不会被写进史书。</div>';
      if (typeof neighborsOf === 'function' && typeof ERAS !== 'undefined' && ERAS[eraIdx]) {
        const nb = neighborsOf(ERAS[eraIdx].id);
        nb.forEach(function (n) {
          const tag = n.kind === 'plant' ? '草木' : '动物';
          html += '<div class="echoRow"><em>[' + tag + '] ' + n.name + '</em>' + n.line + (n.src ? '<span class="statSmall" style="opacity:.55">　（' + n.src + '）</span>' : '') + '</div>';
        });
      }
      if (typeof floraL !== 'undefined' && floraL.length) {
        floraL.forEach(function (f) {
          html += '<div class="echoRow"><em>[' + f.y + ']</em>' + f.txt + '</div>';
        });
      }
      html += '<h3>跟着人走</h3>';
      if (typeof STOWAWAY !== 'undefined' && typeof ERAS !== 'undefined' && ERAS[eraIdx]) {
        const st = STOWAWAY[ERAS[eraIdx].id];
        if (st) {
          html += '<div class="echoRow"><em>[' + st.what + ']</em>' + st.line + '</div>';
        }
      }
      html += '<h3>血脉里的死法</h3>';
      if (typeof gens !== 'undefined') {
        const dead = gens.filter(function (g) { return g.died; }).slice(-6).reverse();
        if (!dead.length) {
          html += '<div class="statSmall">还没有。每一代都还活着。</div>';
        } else {
          dead.forEach(function (g) {
            html += '<div class="echoRow"><em>第' + g.gen + '代 · ' + g.name + ' · ' + g.died + '</em>　' + (g.cause || '死因不明') + '</div>';
          });
          html += '<div class="statSmall">这些死法跟着血脉传下来。下一代出生时，巢里已经知道这些东西会要命。</div>';
        }
      }
      html += '<h3>一个认得你的人</h3>';
      if (typeof companionState === 'function' && companionState()) {
        const cs = companionState();
        html += '<div class="echoRow"><em>' + cs.role + ' · ' + cs.name + '　信任 ' + cs.trust + '/100</em>'
          + (cs.lines[Math.min(cs.stage, cs.lines.length - 1)] || '') + '</div>';
        if (cs.scraps) html += '<div class="statSmall">他在碗里给你留过 ' + cs.scraps + ' 次吃的。</div>';
        if (cs.gift) html += '<div class="statSmall">他给过你一样东西。你没舍得吃。</div>';
        if (cs.quest) {
          const qs = cs.quest;
          const st = qs.stage === 'offer' ? '还没接' : qs.stage === 'active'
            ? '进行中 ' + qs.progress + '/' + qs.need : '已做完';
          html += '<div class="echoRow"><em>他托付的事</em>' + qs.title + '　（' + st + '）</div>';
        }
        if (typeof questLog !== 'undefined' && questLog.length) {
          html += '<div class="statSmall">你替这些人做过事：</div>';
          questLog.slice(-4).forEach(function (q) {
            html += '<div class="echoRow"><em>' + q.year + ' · ' + q.name + '</em>' + q.title + '</div>';
          });
        }
      } else {
        html += '<div class="statSmall">这一段还没有人认得你。</div>';
      }
      html += '<h3>高处的人</h3>';
      if (typeof highbornState === 'function' && highbornState()) {
        const hs = highbornState();
        html += '<div class="echoRow"><em>' + hs.role + ' · ' + hs.title + '　见识 ' + hs.insight + '/9</em>'
          + (hs.lines[Math.min(hs.stage - 1, hs.lines.length - 1)] || '他还没注意到你，你也没看清他。') + '</div>';
        html += '<div class="statSmall">鼠和他做不成朋友：靠近两格，他会叫人；只能远远看着。</div>';
      } else {
        html += '<div class="statSmall">这一段没有遇见高处的人。</div>';
      }
      html += '<h3>关于道德</h3><div class="statSmall">老鼠没有道德观念。它不会因为偷粮而愧疚，也不会因为带走一城人而停下。<br>' +
        '它做的每一件事，都只是为了让下一顿还在。</div>';
    } else if (S.codexTab === 'gene') {
      html += '<h3>血脉基因（第' + (player ? player.gen : 1) + '代 · ' + (player ? player.name : '—') + '）</h3>';
      for (const k in GENE_LAB) {
        const v = player ? player.genes[k] : 0;
        html += '<div class="geneRow"><span>' + GENE_LAB[k] + '</span><b>' + Math.round(v * 100) + '%</b></div>';
        html += '<div class="geneBar"><i style="width:' + Math.round(v * 100) + '%"></i></div>';
      }
      html += '<h3>已得突变（' + mutations.length + '）</h3>';
      if (!mutations.length) html += '<div class="statSmall">还没有。观察历史、血脉传承，都能诱发突变。</div>';
      MUTATIONS.forEach(function (m) {
        const own = mutations.indexOf(m.id) >= 0;
        html += '<span class="mutChip" style="opacity:' + (own ? '1' : '0.32') + '">' + m.icon + ' ' + m.name + '　' + m.desc + '</span>';
      });
      html += '<h3>记忆</h3><div class="statSmall">累计记忆 ' + memories + ' 次 ｜ 每 3 次记忆触发一次突变选择 ｜ 当前进度 ' + memBank + '/3</div>';
    } else if (S.codexTab === 'kin') {
      html += '<h3>族群谱系</h3>';
      gens.slice().reverse().forEach(function (g) {
        html += '<div class="geneRow"><span>第' + g.gen + '代 · ' + g.name + '</span><b>' + g.born + '年' +
          (g.died ? ('卒 ' + g.died + '年 · ' + g.cause) : ' · 当代') + '</b></div>';
      });
      html += '<h3>当前族群</h3>';
      html += '<div class="statSmall">种群 ' + popCount() + ' 只（主控 1 ＋ 幼崽 ' + nest.pups.length + (partner ? ' ＋ 伙伴 1' : '') + '）<br>' +
        '巢穴：' + (nest.alive ? (nest.level + ' 级 · 储粮 ' + Math.floor(nest.store) + '/' + nestCap()) : '尚未筑巢') + '<br>' +
        '繁育 ' + pupsBorn + ' 只 ｜ 折损 ' + deaths + ' 次 ｜ 最长连吃 ' + maxCombo + ' 口</div>';
    } else if (S.codexTab === 'hoard') {
      html += '<h3>亮物收藏（' + hoard.length + '）</h3>';
      html += '<div class="statSmall">老鼠天生喜欢发亮的东西。每收藏一件，存粮上限 +1，粮价 +2%，并得到 1 点记忆。</div>';
      HOARD_ITEMS.forEach(function (it) {
        const own = hoard.indexOf(it.id) >= 0;
        html += '<span class="hoardRow' + (own ? '' : ' lock') + '">' + (own ? it.icon + ' ' + it.name : '？ ' + it.name) +
          (own ? '　' + it.desc : '') + '</span>';
      });
      html += '<h3>巢中藏宝</h3><div class="statSmall">' +
        (hoard.length ? hoard.map(function (id) { const it = HOARD_ITEMS.filter(function (q) { return q.id === id; })[0]; return it ? it.icon : '★'; }).join(' ') : '空空如也。街角有会发光的亮物，靠近就会自动衔走。') + '</div>';
    } else if (S.codexTab === 'ach') {
      html += '<h3>行迹成就（' + Object.keys(achievements).length + '/' + ACHIEVEMENTS.length + '）</h3><div class="achGrid">';
      ACHIEVEMENTS.forEach(function (a) {
        const got = !!achievements[a.id];
        html += '<div class="achRow' + (got ? ' ok' : '') + '"><span>' + (got ? '✦ ' : '· ') + a.name + '</span><b>' + a.desc + '</b></div>';
      });
      html += '</div>';
      if (typeof recognizedPeopleHTML === 'function') html += recognizedPeopleHTML();
  html += '<h3>鼠目所见统计</h3><div class="statSmall">累计观察 ' + totalWitnessed + ' / 4 件想不明白的事<br>这一章已看见 ' + eraWitnessCount() + ' / 4<br>记住：你改变不了历史，但你可以看见它。</div>';
    }
    els.codexBody.innerHTML = html;
  }

  UI.toggleCodex = toggleCodex;
  UI.renderCodex = renderCodex;
})();
