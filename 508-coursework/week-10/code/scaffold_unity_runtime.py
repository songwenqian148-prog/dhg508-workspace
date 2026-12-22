"""Unity runtime layer: rat controller, pickup, board UI, bootstrap, scene builder."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年-unity"


def w(rel, text):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8", newline="")
    print("wrote", rel)


w("Assets/Scripts/Runtime/RatController.cs", """using UnityEngine;

namespace Louxiang.Runtime
{
    /// <summary>鼠的移动：相机相对 WASD，角色控制器，简单重力。</summary>
    [RequireComponent(typeof(CharacterController))]
    public class RatController : MonoBehaviour
    {
        public float speed = 4f;
        public float gravity = -20f;
        public float turnSpeed = 12f;

        private CharacterController _cc;
        private Transform _cam;
        private float _vy;

        private void Awake()
        {
            _cc = GetComponent<CharacterController>();
        }

        private void Start()
        {
            _cam = Camera.main != null ? Camera.main.transform : null;
        }

        private void Update()
        {
            float h = Input.GetAxisRaw("Horizontal");
            float v = Input.GetAxisRaw("Vertical");

            Vector3 fwd = Vector3.forward;
            Vector3 right = Vector3.right;
            if (_cam != null)
            {
                fwd = _cam.forward; fwd.y = 0f; fwd.Normalize();
                right = _cam.right; right.y = 0f; right.Normalize();
            }

            Vector3 dir = fwd * v + right * h;
            if (dir.sqrMagnitude > 1f) dir.Normalize();

            if (dir.sqrMagnitude > 0.01f)
            {
                Quaternion look = Quaternion.LookRotation(dir);
                transform.rotation = Quaternion.Slerp(transform.rotation, look, turnSpeed * Time.deltaTime);
            }

            if (_cc.isGrounded && _vy < 0f) _vy = -2f;
            _vy += gravity * Time.deltaTime;
            _cc.Move((dir * speed + Vector3.up * _vy) * Time.deltaTime);

            if (Input.GetKeyDown(KeyCode.G)) BoardUI.Toggle();
        }
    }
}
""")

w("Assets/Scripts/Runtime/CameraFollow.cs", """using UnityEngine;

namespace Louxiang.Runtime
{
    /// <summary>第三人称跟随：鼠在画面下方三分之一。</summary>
    public class CameraFollow : MonoBehaviour
    {
        public Transform target;
        public Vector3 offset = new Vector3(0f, 2.2f, -3.2f);
        public float smooth = 8f;

        private void LateUpdate()
        {
            if (target == null) return;
            Vector3 want = target.position + offset;
            transform.position = Vector3.Lerp(transform.position, want, smooth * Time.deltaTime);
            transform.LookAt(target.position + Vector3.up * 0.3f);
        }
    }
}
""")

w("Assets/Scripts/Runtime/FragmentPickup.cs", """using UnityEngine;

namespace Louxiang.Runtime
{
    /// <summary>一块碎片：鼠走进来就叼走。</summary>
    [RequireComponent(typeof(SphereCollider))]
    public class FragmentPickup : MonoBehaviour
    {
        public string fragmentId;
        public string fragmentName;

        private void Reset()
        {
            var col = GetComponent<SphereCollider>();
            col.isTrigger = true;
            col.radius = 0.8f;
        }

        private void OnTriggerEnter(Collider other)
        {
            if (!other.CompareTag("Player")) return;
            if (GameBootstrap.Instance == null) return;
            GameBootstrap.Instance.Collect(fragmentId, fragmentName, transform.position);
            Destroy(gameObject);
        }
    }
}
""")

w("Assets/Scripts/Runtime/BoardUI.cs", """using System.Text;
using UnityEngine;

namespace Louxiang.Runtime
{
    /// <summary>案板：已收集的碎片、四种说法的进度、当前主线。用 OnGUI，避免 UGUI 依赖。</summary>
    public class BoardUI : MonoBehaviour
    {
        public static BoardUI Instance;

        private bool _open;
        private string _toast = "";
        private float _toastUntil;
        private GUIStyle _box;
        private GUIStyle _title;
        private GUIStyle _row;

        private void Awake()
        {
            Instance = this;
        }

        public static void Toggle()
        {
            if (Instance != null) Instance._open = !Instance._open;
        }

        public void Toast(string text)
        {
            _toast = text;
            _toastUntil = Time.time + 3f;
        }

        private void EnsureStyles()
        {
            if (_box != null) return;
            _box = new GUIStyle(GUI.skin.box) { alignment = TextAnchor.UpperLeft, padding = new RectOffset(16, 16, 12, 12) };
            _title = new GUIStyle(GUI.skin.label) { fontSize = 18, fontStyle = FontStyle.Bold, normal = { textColor = new Color(0.86f, 0.75f, 0.5f) } };
            _row = new GUIStyle(GUI.skin.label) { fontSize = 14, wordWrap = true, normal = { textColor = new Color(0.85f, 0.83f, 0.76f) } };
        }

        private void OnGUI()
        {
            EnsureStyles();

            var boot = GameBootstrap.Instance;
            if (boot == null) return;

            GUI.Label(new Rect(12, 10, 460, 60),
                "碎片 " + boot.Found + " / " + boot.Total + "　说法 " + boot.DoneCount + " / " + boot.HypothesisCount +
                "\\n主线：" + boot.MainlineTitle + "　(G 案板)", _row);

            if (Time.time < _toastUntil)
            {
                GUI.Label(new Rect(Screen.width / 2f - 200, 60, 400, 30), _toast,
                    new GUIStyle(_row) { alignment = TextAnchor.MiddleCenter });
            }

            if (!_open) return;

            float w = Mathf.Min(640f, Screen.width - 40f);
            float h = Mathf.Min(520f, Screen.height - 80f);
            var rect = new Rect((Screen.width - w) / 2f, (Screen.height - h) / 2f, w, h);
            GUI.Box(rect, GUIContent.none, _box);
            GUILayout.BeginArea(new Rect(rect.x + 18, rect.y + 14, rect.width - 36, rect.height - 28));
            GUILayout.Label("案板 · 它叼回来的东西", _title);

            var sb = new StringBuilder();
            foreach (var id in boot.Collection.Collected)
            {
                var f = boot.Collection.Get(id);
                if (f != null) sb.AppendLine("· " + f.name + "（" + f.from + "）　" + f.note);
            }
            if (sb.Length == 0) sb.AppendLine("还没有。巷子里发光的碎片，走进去就叼走。");
            GUILayout.Label(sb.ToString(), _row);

            GUILayout.Space(8);
            GUILayout.Label("这些碎片能拼出几种说法", _title);
            foreach (var p in boot.Collection.AllProgress())
            {
                string state = p.Done ? "可以成立" : "还缺 " + p.Missing + " 块";
                GUILayout.Label("· " + p.Hypothesis.title + "（" + state + "）　来源：" +
                    (p.Sources.Count == 0 ? "—" : string.Join("、", p.Sources)), _row);
            }

            GUILayout.Space(8);
            GUILayout.Label("它不认识这些字。它只是把东西叼回来。", _row);
            GUILayout.EndArea();
        }
    }
}
""")

w("Assets/Scripts/Runtime/GameBootstrap.cs", """using System.Collections.Generic;
using System.IO;
using UnityEngine;
using Louxiang.Core;

namespace Louxiang.Runtime
{
    /// <summary>场景入口：读碎片表、建收集系统、铺一条街、生成鼠与碎片。</summary>
    public class GameBootstrap : MonoBehaviour
    {
        public static GameBootstrap Instance;

        public int totalPickups = 12;
        public float fieldRadius = 12f;

        public CollectionSystem Collection { get; private set; }
        public int Found => Collection != null ? Collection.FoundCount : 0;
        public int Total => Collection != null ? Collection.TotalCount : 0;
        public int DoneCount { get; private set; }
        public int HypothesisCount { get; private set; }
        public string MainlineTitle { get; private set; } = "什么都没拼出来";

        private readonly List<Fragment> _fragments = new List<Fragment>();
        private readonly List<Hypothesis> _hypotheses = new List<Hypothesis>();

        private void Awake()
        {
            Instance = this;
            LoadData();
            BuildWorld();
            SpawnFragments();
            RefreshMainline();
        }

        private void LoadData()
        {
            var asset = Resources.Load<TextAsset>("Data/fragments");
            if (asset != null)
            {
                var table = JsonUtility.FromJson<FragmentTable>(asset.text);
                if (table != null && table.fragments != null) _fragments.AddRange(table.fragments);
            }

            // 说法表先写在代码里；以后可以换成 Resources/Data/hypotheses.json
            _hypotheses.Add(new Hypothesis { id = "h1", title = "史记：屠岸贾灭赵，程婴藏孤", need = 3, sources = new List<string> { "史官", "军中", "家臣" } });
            _hypotheses.Add(new Hypothesis { id = "h2", title = "左传：庄姬诬告，没有孤儿", need = 3, sources = new List<string> { "后宫", "史官", "市井" } });
            _hypotheses.Add(new Hypothesis { id = "h3", title = "杂剧：药箱藏婴，程婴献子", need = 3, sources = new List<string> { "宫门", "下宫", "戏班" } });
            _hypotheses.Add(new Hypothesis { id = "h4", title = "没有孤儿：赵武是另一支", need = 3, sources = new List<string> { "市井", "乱葬", "空棺" } });

            Collection = new CollectionSystem(_fragments, _hypotheses);
            HypothesisCount = _hypotheses.Count;
        }

        private void BuildWorld()
        {
            // 地面
            if (GameObject.Find("Ground") == null)
            {
                var ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
                ground.name = "Ground";
                ground.transform.localScale = new Vector3(6f, 1f, 6f);
                ground.GetComponent<Renderer>().material.color = new Color(0.42f, 0.36f, 0.27f);
            }

            // 鼠
            if (GameObject.FindWithTag("Player") == null)
            {
                var rat = GameObject.CreatePrimitive(PrimitiveType.Capsule);
                rat.name = "Rat";
                rat.tag = "Player";
                rat.transform.localScale = new Vector3(0.35f, 0.25f, 0.5f);
                rat.transform.position = new Vector3(0f, 0.4f, 0f);
                rat.GetComponent<Renderer>().material.color = new Color(0.35f, 0.33f, 0.31f);
                rat.AddComponent<CharacterController>();
                rat.AddComponent<RatController>();
            }

            // 相机
            if (Camera.main == null)
            {
                var camGo = new GameObject("Main Camera");
                camGo.tag = "MainCamera";
                var cam = camGo.AddComponent<Camera>();
                cam.backgroundColor = new Color(0.09f, 0.07f, 0.05f);
                camGo.transform.position = new Vector3(0f, 2.6f, -3.4f);
                var follow = camGo.AddComponent<CameraFollow>();
                var player = GameObject.FindWithTag("Player");
                if (player != null) follow.target = player.transform;
            }

            // 光
            if (GameObject.Find("Key Light") == null)
            {
                var lightGo = new GameObject("Key Light");
                var light = lightGo.AddComponent<Light>();
                light.type = LightType.Directional;
                light.intensity = 1.1f;
                light.color = new Color(1f, 0.86f, 0.65f);
                lightGo.transform.rotation = Quaternion.Euler(42f, -35f, 0f);
            }

            // 案板 UI
            if (FindObjectOfType<BoardUI>() == null)
            {
                gameObject.AddComponent<BoardUI>();
            }
        }

        private void SpawnFragments()
        {
            int count = Mathf.Min(totalPickups, _fragments.Count);
            for (int i = 0; i < count; i++)
            {
                float ang = i / (float)count * Mathf.PI * 2f;
                float r = 4f + (i % 4) * 2.2f;
                var go = GameObject.CreatePrimitive(PrimitiveType.Cube);
                go.name = "Fragment_" + _fragments[i].id;
                go.transform.localScale = Vector3.one * 0.28f;
                go.transform.position = new Vector3(Mathf.Cos(ang) * r, 0.25f, Mathf.Sin(ang) * r);
                go.transform.Rotate(new Vector3(20f, i * 30f, 10f));
                var mat = go.GetComponent<Renderer>().material;
                mat.color = new Color(0.85f, 0.72f, 0.42f, 1f);
                mat.EnableKeyword("_EMISSION");
                mat.SetColor("_EmissionColor", new Color(0.35f, 0.25f, 0.08f));

                var col = go.GetComponent<BoxCollider>();
                col.isTrigger = true;
                var pick = go.AddComponent<FragmentPickup>();
                pick.fragmentId = _fragments[i].id;
                pick.fragmentName = _fragments[i].name;
            }
        }

        public void Collect(string id, string name, Vector3 at)
        {
            if (Collection == null || string.IsNullOrEmpty(id)) return;
            if (!Collection.Collect(id)) return;
            RefreshMainline();
            if (BoardUI.Instance != null) BoardUI.Instance.Toast("叼回：" + name);
        }

        private void RefreshMainline()
        {
            var m = MainlineResolver.Resolve(Collection);
            MainlineTitle = m.title;
            DoneCount = 0;
            foreach (var p in Collection.AllProgress()) if (p.Done) DoneCount++;
        }
    }
}
""")

w("Assets/Editor/PrototypeSceneBuilder.cs", """using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace Louxiang.EditorTools
{
    /// <summary>菜单：旁证 / 建立原型场景。生成一个可直接 Play 的最小场景。</summary>
    public static class PrototypeSceneBuilder
    {
        [MenuItem("旁证/建立原型场景")]
        public static void Build()
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            var boot = new GameObject("GameBootstrap");
            boot.AddComponent<Louxiang.Runtime.GameBootstrap>();

            var ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
            ground.name = "Ground";
            ground.transform.localScale = new Vector3(6f, 1f, 6f);
            ground.GetComponent<Renderer>().sharedMaterial.color = new Color(0.42f, 0.36f, 0.27f);

            var cam = new GameObject("Main Camera");
            cam.tag = "MainCamera";
            var c = cam.AddComponent<Camera>();
            c.backgroundColor = new Color(0.09f, 0.07f, 0.05f);
            cam.AddComponent<AudioListener>();
            cam.transform.position = new Vector3(0f, 2.6f, -3.4f);

            var lightGo = new GameObject("Key Light");
            var l = lightGo.AddComponent<Light>();
            l.type = LightType.Directional;
            l.intensity = 1.1f;
            l.color = new Color(1f, 0.86f, 0.65f);
            lightGo.transform.rotation = Quaternion.Euler(42f, -35f, 0f);

            System.IO.Directory.CreateDirectory("Assets/Scenes");
            EditorSceneManager.SaveScene(scene, "Assets/Scenes/Prototype.unity");
            Debug.Log("旁证：Prototype.unity 已生成，按 Play 开始。");
        }
    }
}
""")

# README 更新
readme = ROOT / "README.md"
t = readme.read_text(encoding="utf-8")
add = """

## 运行时层（新增）

| 文件 | 作用 |
| --- | --- |
| `Assets/Scripts/Runtime/GameBootstrap.cs` | 场景入口：读 `Resources/Data/fragments.json`、铺地、生成鼠与碎片、算主线 |
| `Assets/Scripts/Runtime/RatController.cs` | 鼠的移动（相机相对 WASD + CharacterController） |
| `Assets/Scripts/Runtime/CameraFollow.cs` | 第三人称跟随 |
| `Assets/Scripts/Runtime/FragmentPickup.cs` | 走进碎片即叼走 |
| `Assets/Scripts/Runtime/BoardUI.cs` | 案板（OnGUI）：碎片、四种说法进度、当前主线 |
| `Assets/Editor/PrototypeSceneBuilder.cs` | 菜单 **旁证 / 建立原型场景**，一键生成可 Play 的场景 |

## 第一次打开（三步）

1. Unity Hub 安装 **2022.3 LTS**（建议装 G 盘）
2. Add 本目录 → 等它拉包、编译
3. 菜单 **旁证 / 建立原型场景** → 打开 `Assets/Scenes/Prototype.unity` → 按 **Play**
   - WASD 移动，走进金色方块即叼回碎片
   - 按 **G** 打开案板
"""
if "运行时层（新增）" not in t:
    readme.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("README updated")
print("done")
