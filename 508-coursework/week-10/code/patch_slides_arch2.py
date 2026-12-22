"""Fill architecture slides and fix Loop 4 wording."""

from pathlib import Path

DECK = Path(__file__).resolve().parents[1] / "slides" / "index.html"
t = DECK.read_text(encoding="utf-8")

# ---- Loop 4 标题与说明 ----
t = t.replace("<h2>两条真实反馈，两条回归锁</h2>", "<h2>四条反馈，四条回归锁</h2>")
t = t.replace("这两条是<b>转述</b>，不是逐字原话。", "这四条是<b>转述</b>，不是逐字原话。")

# ---- 架构 1：补一行卡片（状态机 / 事件管线 / 判词链路）----
anchor1 = """      <div class="card">
        <h3>为什么是经典脚本</h3>
        <ul>
          <li>单文件交付：<code>build_game_single.py</code> 把 83 个脚本内联</li>
          <li>全局命名空间，加载顺序即依赖顺序</li>
          <li>没有打包器：改一行、刷新即可，适合课程迭代</li>
        </ul>
      </div>
    </div>
  </div>
</section>"""

add1 = """      <div class="card">
        <h3>为什么是经典脚本</h3>
        <ul>
          <li>单文件交付：<code>build_game_single.py</code> 把 83 个脚本内联</li>
          <li>全局命名空间，加载顺序即依赖顺序</li>
          <li>没有打包器：改一行、刷新即可，适合课程迭代</li>
        </ul>
      </div>
    </div>
    <div class="cols c3" style="margin-top:4px">
      <div class="card">
        <h3>状态机</h3>
        <ul>
          <li><code>title</code> → <code>play</code> → <code>observe</code> → <code>dead</code> → 判词</li>
          <li>观察时暂停输入但不暂停世界（事件还在走）</li>
          <li>换纪元由 <code>migrate.js</code> 统一收口</li>
        </ul>
      </div>
      <div class="card">
        <h3>事件管线</h3>
        <ul>
          <li>事件表写 <code>at</code>（第几秒）与 <code>dur</code></li>
          <li>触发 → 改地形（<code>setT</code>）/ 生成人类 / 起火</li>
          <li>同时写「回声」与「你们不知道的事」两条记录</li>
        </ul>
      </div>
      <div class="card">
        <h3>判词链路</h3>
        <ul>
          <li><code>collectRunRecord()</code> 汇总这一局</li>
          <li>POST <code>/api/judge</code> → Worker → DeepSeek</li>
          <li>四项分数：活下来 / 牵连 / 见证 / 人情；失败回落本地判词</li>
        </ul>
      </div>
    </div>
  </div>
</section>"""

assert anchor1 in t
t = t.replace(anchor1, add1, 1)

# ---- 架构 2：补一行卡片（规模 / 依赖顺序 / 文件样例）----
anchor2 = """      <div class="dim">output: deploy/louxiang/index.html (1776 KB, js 1709 KB)</div>
    </div>
  </div>
</section>"""

add2 = """      <div class="dim">output: deploy/louxiang/index.html (1776 KB, js 1709 KB)</div>
    </div>
    <div class="cols c3" style="margin-top:4px">
      <div class="card">
        <h3>数据规模</h3>
        <ul>
          <li>6 段纪元 · 24 条史事 · 24 条主张</li>
          <li>6 条支线 · 6 个低处的人 · 6 个高处的人</li>
          <li>83 个脚本 · 1 个 HTML · 1 个 Worker</li>
        </ul>
      </div>
      <div class="card">
        <h3>加载顺序就是依赖</h3>
        <ul>
          <li><code>three.min.js</code> → <code>textures</code> → <code>geo-advanced</code> → <code>materials</code></li>
          <li><code>data/*</code> → <code>game/*</code> → <code>main.js:boot()</code></li>
          <li>顺序错了就是 <code>undefined</code>；测试里有一条专门锁脚本顺序</li>
        </ul>
      </div>
      <div class="card">
        <h3>一处真实的耦合</h3>
        <ul>
          <li><code>rig.torso.position</code> 是旧拼装模型的接口</li>
          <li>蒙皮模型用代理对象吃掉这次赋值，动画代码不用改</li>
          <li>这就是"换建模方式"时最省事的一刀</li>
        </ul>
      </div>
    </div>
  </div>
</section>"""

assert anchor2 in t
t = t.replace(anchor2, add2, 1)

DECK.write_text(t, encoding="utf-8", newline="")
print("filled architecture slides")
