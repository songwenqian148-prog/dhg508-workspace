'use strict';
/* =========================================================================
   陋巷纪年 · game/mutations —— 突变选择与成就解锁
   ========================================================================= */
function offerMutation(reason) {
  if (state !== 'play' && state !== 'dead') { mutationQueue++; return; }
  if (pendingMutation) { mutationQueue++; return; }
  const pool = MUTATIONS.filter(function (m) { return !hasMut(m.id); });
  if (!pool.length) return;
  const cards = [];
  while (cards.length < 3 && pool.length) cards.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  pendingMutation = true;
  state = 'mutation';
  UI.openMutation(cards, reason, function (card) {
    addMut(card.id);
    pendingMutation = false;
    if (mutationQueue > 0) mutationQueue--;
    if (card.special === 'companion' && !partner && nest.pups.length) {
      const oldest = nest.pups.reduce(function (a, b) { return a.age > b.age ? a : b; });
      makePartner(oldest);
    }
    if (card.visual === 'albino' && player) {
      player.skin = 'white';
      rebuildPlayerRig('white', hasMut('giant'));
    }
    if (card.visual === 'big' && player) {
      rebuildPlayerRig(player.skin, true);
    }
    state = 'play';
    toast('突变：「' + card.name + '」', 'good');
    chron('第' + player.gen + '代获得突变：' + card.name);
    if (mutationQueue > 0) setTimeout(function () { offerMutation('记忆积累'); }, 500);
    UI.updateHUD();
  });
}
function unlock(id) {
  if (achievements[id]) return;
  const a = ACHIEVEMENTS.filter(function (q) { return q.id === id; })[0];
  if (!a) return;
  achievements[id] = Date.now();
  toast('成就 · ' + a.name, 'ach');
  sfx('achieve');
  chron('达成成就：' + a.name);
}

/* =========================================================================
   老鼠做过的事在人类世界里留下的回声
   老鼠没有道德：它偷粮是因为饿，传播疫病是因为吃腐食，掏洞是因为要住。
   这里只记录后果，不做评判。
   ========================================================================= */
