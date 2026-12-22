"""Highborn marker + codex quest log + toast dedupe."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GAME = ROOT.parent / "final project" / "陋巷纪年"


def patch(path: Path, old: str, new: str, label: str) -> None:
    t = path.read_text(encoding="utf-8")
    if new.strip() and new.strip() in t:
        print(f"  already: {label}")
        return
    if old not in t:
        print(f"  MISS: {label}")
        return
    path.write_text(t.replace(old, new, 1), encoding="utf-8", newline="")
    print(f"  ok: {label}")


# 1) 高处的人也有标记：看得见的「见识」进度
p = GAME / "js" / "game" / "companion.js"
patch(
    p,
    """function updateHighborn(dt) {
  if (!highborn || !player || !player.alive) return;
  highborn.t += dt;""",
    """function highbornMarker() {
  if (!highborn) return null;
  if (!highborn.marker) {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;transform:translate(-50%,-100%);font:bold 13px/1 "Songti SC",serif;' +
      'color:#cfd8c0;text-shadow:0 0 6px rgba(0,0,0,.9);pointer-events:none;z-index:7;display:none';
    document.body.appendChild(el);
    highborn.marker = el;
  }
  return highborn.marker;
}

function updateHighbornMarker() {
  const el = highbornMarker();
  if (!el || !highborn || !camera) return;
  const v = new THREE.Vector3(highborn.x + 0.5, GROUND_Y + 2.1, highborn.z + 0.5).project(camera);
  if (v.z > 1) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.textContent = highborn.stage >= 3 ? '✓' : '？' + Math.round(highbornInsight) + '/9';
  el.style.color = highborn.stage >= 3 ? '#e8d9a0' : '#cfd8c0';
  el.style.left = ((v.x * 0.5 + 0.5) * window.innerWidth) + 'px';
  el.style.top = ((-v.y * 0.5 + 0.5) * window.innerHeight) + 'px';
}

function updateHighborn(dt) {
  if (!highborn || !player || !player.alive) return;
  highborn.t += dt;
  updateHighbornMarker();""",
    "highborn marker",
)

# 2) 喂食只提示一次
patch(
    p,
    """    companion.quest.progress++;
    toast('（' + companion.name + ' 收下了 · ' + companion.quest.progress + '/' + companion.quest.def.need + '）', 'good');
    if (companion.quest.progress >= companion.quest.def.need) completeCompanionQuest();
  }
  toast(companion.name + ' 接过你嘴里的粮，看了你一眼。', 'good');""",
    """    companion.quest.progress++;
    toast(companion.name + ' 收下了（' + companion.quest.progress + '/' + companion.quest.def.need + '）', 'good');
    if (companion.quest.progress >= companion.quest.def.need) completeCompanionQuest();
  } else {
    toast(companion.name + ' 接过你嘴里的粮，看了你一眼。', 'good');
  }""",
    "single feed toast",
)

# 3) 史册：支线记录 + 后果
p = GAME / "js" / "ui" / "codex.js"
patch(
    p,
    """        if (cs.quest) {
          const qs = cs.quest;
          const st = qs.stage === 'offer' ? '还没接' : qs.stage === 'active'
            ? '进行中 ' + qs.progress + '/' + qs.need : '已做完';
          html += '<div class="echoRow"><em>他托付的事</em>' + qs.title + '　（' + st + '）</div>';
        }""",
    """        if (cs.quest) {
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
        }""",
    "codex quest log",
)

print("done")
