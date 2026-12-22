"""Add architecture slides and the two new feedback items to the deck."""

from pathlib import Path

DECK = Path(__file__).resolve().parents[1] / "slides" / "index.html"
t = DECK.read_text(encoding="utf-8")

# ---- 1) 封面页数 ----
t = t.replace("6 分钟 ／ 10 页 ／ ← → 翻页", "6 分钟 ／ 12 页 ／ ← → 翻页")

# ---- 2) 总览数字 ----
t = t.replace("<p><b>47 项</b>：既有游戏逻辑", "<p><b>52 项</b>：既有游戏逻辑")

# ---- 3) 终端数字 ----
t = t.replace("Test Files  9 passed (9)", "Test Files  10 passed (10)")
t = t.replace("Tests  47 passed (47)", "Tests  52 passed (52)")

# ---- 4) Loop 2 测什么：补 nav ----
t = t.replace("<li>BFS 寻路与卡住检测（<code>navNext</code> / <code>stuckT</code>）</li>",
              "<li>寻路：BFS 路径、切向滑墙、0.45 s 换目标、1.0 s 脱困</li>")

# ---- 5) Loop 4 表格：四条反馈 ----
old_rows = """      <tr>
        <td><b>1</b></td>
        <td>「出现严重掉帧，建议做成 120 帧。」<br><span class="cap">转述，verbatim = false</span></td>
        <td>像素比 1.25；PCF 阴影；自适应分辨率；低帧降级；阴影每 3 帧</td>
        <td><code>feedback.spec.js › 回归：掉帧</code></td>
      </tr>
      <tr>
        <td><b>2</b></td>
        <td>「人物老是撞墙。」<br><span class="cap">转述，verbatim = false</span></td>
        <td>格子 BFS 寻路；0.7 秒无位移就换目标</td>
        <td><code>feedback.spec.js › 回归：人物撞墙</code></td>
      </tr>"""

new_rows = """      <tr>
        <td><b>1</b></td>
        <td>「出现严重掉帧，建议做成 120 帧。」<br><span class="cap">转述，verbatim = false</span></td>
        <td>像素比 1.25；PCF 阴影；自适应分辨率；低帧降级；阴影每 3 帧</td>
        <td><code>feedback.spec.js › 掉帧</code></td>
      </tr>
      <tr>
        <td><b>2</b></td>
        <td>「路人行为低能，老是撞墙。」<br><span class="cap">转述，verbatim = false</span></td>
        <td>切向滑墙（±0.9/±1.7/±2.4）；0.45 s 换目标；1.0 s 脱困；巡逻目标校验可达性</td>
        <td><code>nav.spec.js › 撞墙</code></td>
      </tr>
      <tr>
        <td><b>3</b></td>
        <td>「猫卡在墙里出不来。」<br><span class="cap">转述，verbatim = false</span></td>
        <td>猫改走地面路径（原来 <code>climber=true</code> 把墙当路）；每帧 <code>unstuckEntity</code> 兜底</td>
        <td><code>nav.spec.js › 猫走地面</code></td>
      </tr>
      <tr>
        <td><b>4</b></td>
        <td>「人物还是不像人。」<br><span class="cap">转述，verbatim = false</span></td>
        <td>拼装 → 骨骼蒙皮 → 内嵌 GLB（<code>?realhead=1</code> 试用）</td>
        <td><code>skinned.spec.js</code></td>
      </tr>"""

assert old_rows in t
t = t.replace(old_rows, new_rows, 1)

# ---- 6) 结尾数字 ----
t = t.replace('<div class="num">51<small>项自动检查</small></div>', '<div class="num">56<small>项自动检查</small></div>')
t = t.replace('<p>vitest 47 + Playwright 4。</p>', '<p>vitest 52 + Playwright 4。</p>')

# ---- 7) 插入两页架构 ----
anchor = "<!-- 5 · Loop 2 命令 -->"
arch = """<!-- 架构 1 · 一帧的流水线 -->
<section class="slide">
  <div class="kicker">ARCH 1 · 运行链路</div>
  <h2>一帧里发生了什么</h2>
  <div class="body">
    <div class="card" style="padding:14px 16px">
      <div style="display:flex;gap:6px;align-items:stretch;flex-wrap:wrap;font-size:13.5px;line-height:1.5">
        <div style="flex:1;min-width:118px;border:1px solid #4b3d27;padding:8px 9px;background:rgba(12,9,6,.6)">
          <b style="color:#dcbf80">① 输入</b><br><span style="color:#9c8f77">input.js</span><br>WASD · E · Q · V · M
        </div>
        <div style="align-self:center;color:#6d5f45">→</div>
        <div style="flex:1;min-width:118px;border:1px solid #4b3d27;padding:8px 9px;background:rgba(12,9,6,.6)">
          <b style="color:#dcbf80">② 玩家</b><br><span style="color:#9c8f77">player-update.js</span><br>移动 · 觅食 · 隐匿
        </div>
        <div style="align-self:center;color:#6d5f45">→</div>
        <div style="flex:1;min-width:118px;border:1px solid #4b3d27;padding:8px 9px;background:rgba(12,9,6,.6)">
          <b style="color:#dcbf80">③ AI</b><br><span style="color:#9c8f77">ai.js · nav.js</span><br>巡逻 / 追 / 逃 · BFS
        </div>
        <div style="align-self:center;color:#6d5f45">→</div>
        <div style="flex:1;min-width:118px;border:1px solid #4b3d27;padding:8px 9px;background:rgba(12,9,6,.6)">
          <b style="color:#dcbf80">④ 纪元规则</b><br><span style="color:#9c8f77">era-rules.js</span><br>每段一个动词
        </div>
        <div style="align-self:center;color:#6d5f45">→</div>
        <div style="flex:1;min-width:118px;border:1px solid #4b3d27;padding:8px 9px;background:rgba(12,9,6,.6)">
          <b style="color:#dcbf80">⑤ 世界重建</b><br><span style="color:#9c8f77">build-props.js</span><br>实例化 · 脏标记
        </div>
        <div style="align-self:center;color:#6d5f45">→</div>
        <div style="flex:1;min-width:118px;border:1px solid #4b3d27;padding:8px 9px;background:rgba(12,9,6,.6)">
          <b style="color:#dcbf80">⑥ 渲染</b><br><span style="color:#9c8f77">three r160</span><br>阴影每 3 帧
        </div>
        <div style="align-self:center;color:#6d5f45">→</div>
        <div style="flex:1;min-width:118px;border:1px solid #4b3d27;padding:8px 9px;background:rgba(12,9,6,.6)">
          <b style="color:#dcbf80">⑦ UI</b><br><span style="color:#9c8f77">observe · codex</span><br>双声道 · 史册
        </div>
      </div>
    </div>
    <div class="cols c3" style="margin-top:4px">
      <div class="card">
        <h3>帧循环</h3>
        <ul>
          <li><code>requestAnimationFrame</code> 不锁帧；高刷屏能跑满</li>
          <li><code>dt</code> 钳在 0.05 秒，防止切后台后瞬移</li>
          <li>渲染顺序固定：相机 → 实体同步 → 粒子 → 渲染</li>
        </ul>
      </div>
      <div class="card">
        <h3>预算</h3>
        <ul>
          <li>draw calls ≈ <b>90</b>，三角形 ≈ <b>140k</b></li>
          <li>阴影 pass 每 3 帧一次（省约 2/3）</li>
          <li>低帧率：关阴影、去法线、分辨率降到 0.7</li>
        </ul>
      </div>
      <div class="card">
        <h3>为什么是经典脚本</h3>
        <ul>
          <li>单文件交付：<code>build_game_single.py</code> 把 83 个脚本内联</li>
          <li>全局命名空间，加载顺序即依赖顺序</li>
          <li>没有打包器：改一行、刷新即可，适合课程迭代</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<!-- 架构 2 · 模块与数据 -->
<section class="slide">
  <div class="kicker">ARCH 2 · 模块与数据</div>
  <h2>代码怎么分，数据怎么走</h2>
  <div class="body">
    <div class="cols c2">
      <div class="card">
        <h3>目录与职责</h3>
        <table>
          <tr><th>目录</th><th>职责</th></tr>
          <tr><td><code>js/core</code></td><td>材质、纹理、地形、模型拼装、火焰与粒子</td></tr>
          <tr><td><code>js/models</code></td><td>人（拼装 / 蒙皮 / 内嵌 GLB 头）、猫、动画</td></tr>
          <tr><td><code>js/data</code></td><td>六段纪元、24 条史事、支线人物、成就</td></tr>
          <tr><td><code>js/game</code></td><td>循环、玩家、AI、寻路、纪元规则、存档、判词</td></tr>
          <tr><td><code>js/ui</code></td><td>观察卡、史册、HUD、物件标签</td></tr>
          <tr><td><code>js/lib</code></td><td>GLTFLoader（ESM → 经典脚本）</td></tr>
        </table>
      </div>
      <div class="card">
        <h3>数据流</h3>
        <ul>
          <li><b>史实</b> → <code>claims.json</code>（据 / 推断 / 设）→ <code>era-*.js</code> 的 <code>fact / dispute</code></li>
          <li><b>事件表</b>：<code>at</code> 秒触发 → 改地形 / 驱动人类反应 → 写进回声与「你们不知道的事」</li>
          <li><b>玩家状态</b>：六条状态 + 鼠账四量 → 阈值解锁 → 史册</li>
          <li><b>关系</b>：信任 / 见识 → 支线 → <code>questLog</code> → 判词的「人情」</li>
          <li><b>存档</b>：每段纪元开始写 localStorage 快照</li>
        </ul>
      </div>
    </div>
    <div class="term" style="margin-top:2px">
      <div class="dim">// 单文件构建（不打包，只内联）</div>
      <div><span class="cmd">python week-09/code/build_game_single.py</span></div>
      <div class="ok">scripts inlined: 83</div>
      <div class="dim">output: deploy/louxiang/index.html (1776 KB, js 1709 KB)</div>
    </div>
  </div>
</section>

"""
assert anchor in t
t = t.replace(anchor, arch + anchor, 1)

DECK.write_text(t, encoding="utf-8", newline="")
print("deck updated:", t.count('class="slide'))
