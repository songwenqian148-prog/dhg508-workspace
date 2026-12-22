"""Scaffold the Unity project files (no Unity needed to create them)."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年-unity"
ROOT.mkdir(parents=True, exist_ok=True)


def w(rel, text):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8", newline="")
    print("wrote", rel)


w("ProjectSettings/ProjectVersion.txt", "m_EditorVersion: 2022.3.62f1\nm_EditorVersionWithRevision: 2022.3.62f1 (abcdef123456)\n")

w("Packages/manifest.json", """{
  "dependencies": {
    "com.unity.render-pipelines.universal": "14.0.11",
    "com.unity.inputsystem": "1.7.0",
    "com.unity.test-framework": "1.1.33",
    "com.unity.textmeshpro": "3.0.6",
    "com.unity.modules.ui": "1.0.0",
    "com.unity.modules.physics": "1.0.0",
    "com.unity.modules.animation": "1.0.0",
    "com.unity.modules.audio": "1.0.0"
  }
}
""")

w("Assets/Tests/EditMode/Louxiang.Tests.asmdef", """{
  "name": "Louxiang.Tests",
  "rootNamespace": "Louxiang.Tests",
  "references": ["Louxiang.Core"],
  "includePlatforms": ["Editor"],
  "excludePlatforms": [],
  "allowUnsafeCode": false,
  "overrideReferences": true,
  "precompiledReferences": ["nunit.framework.dll"],
  "autoReferenced": false,
  "defineConstraints": ["UNITY_INCLUDE_TESTS"],
  "versionDefines": [],
  "noEngineReferences": false
}
""")

w("Assets/Scripts/Core/Louxiang.Core.asmdef", """{
  "name": "Louxiang.Core",
  "rootNamespace": "Louxiang.Core",
  "references": [],
  "includePlatforms": [],
  "excludePlatforms": [],
  "allowUnsafeCode": false,
  "overrideReferences": false,
  "precompiledReferences": [],
  "autoReferenced": true,
  "defineConstraints": [],
  "versionDefines": [],
  "noEngineReferences": false
}
""")

w("Assets/Tests/EditMode/MainlineTests.cs", """using System.Collections.Generic;
using NUnit.Framework;
using Louxiang.Core;

namespace Louxiang.Tests
{
    public class MainlineTests
    {
        private static CollectionSystem Make()
        {
            var frags = new List<Fragment>
            {
                new Fragment { id = "f1", name = "药方", from = "太医院抄本", supports = new List<string> { "h1" } },
                new Fragment { id = "f2", name = "捕令", from = "官府", supports = new List<string> { "h1" } },
                new Fragment { id = "f3", name = "竹简", from = "史官", supports = new List<string> { "h1" } },
                new Fragment { id = "f4", name = "私信", from = "后宫", supports = new List<string> { "h2" } },
                new Fragment { id = "f5", name = "口供", from = "市井", supports = new List<string> { "h2" } },
                new Fragment { id = "f6", name = "空棺", from = "下宫", supports = new List<string> { "h2" } }
            };
            var hyps = new List<Hypothesis>
            {
                new Hypothesis { id = "h1", title = "史记：藏孤复仇", need = 3 },
                new Hypothesis { id = "h2", title = "左传：没有孤儿", need = 3 }
            };
            return new CollectionSystem(frags, hyps);
        }

        [Test]
        public void EmptyCollection_IsNoMainline()
        {
            var m = MainlineResolver.Resolve(Make());
            Assert.AreEqual("none", m.id);
        }

        [Test]
        public void OneHypothesisComplete_GivesItsMainline()
        {
            var c = Make();
            c.Collect("f1"); c.Collect("f2"); c.Collect("f3");
            var m = MainlineResolver.Resolve(c);
            Assert.AreEqual("single-h1", m.id);
            Assert.AreEqual("史记线：藏孤复仇", m.title);
        }

        [Test]
        public void TwoHypothesesComplete_IsSplit()
        {
            var c = Make();
            foreach (var id in new[] { "f1", "f2", "f3", "f4", "f5", "f6" }) c.Collect(id);
            var m = MainlineResolver.Resolve(c);
            Assert.AreEqual("split", m.id);
        }

        [Test]
        public void DuplicateCollect_IsIgnored()
        {
            var c = Make();
            Assert.IsTrue(c.Collect("f1"));
            Assert.IsFalse(c.Collect("f1"));
            Assert.AreEqual(1, c.FoundCount);
        }
    }
}
""")

# 数据：与 JS 的 fragments.js 对齐
w("Assets/Resources/Data/fragments.json", """{
  "fragments": [
    { "id": "f1", "name": "半张药方", "from": "太医院抄本", "sense": "苦味", "note": "写着「戾气自口鼻入」", "supports": ["h1"] },
    { "id": "f2", "name": "钉门的木条", "from": "官差", "sense": "木头味", "note": "上面有官印", "supports": ["h1", "h3"] },
    { "id": "f3", "name": "一只死鼠", "from": "巷子", "sense": "腐臭", "note": "和你长得一样", "supports": ["h2"] },
    { "id": "f4", "name": "井口的布", "from": "邻家妇人", "sense": "湿布味", "note": "盖在井上，怕人打水", "supports": ["h3"] },
    { "id": "f5", "name": "半页账", "from": "粮行", "sense": "纸墨味", "note": "「鼠耗」一栏被涂掉", "supports": ["h2", "h3"] },
    { "id": "f6", "name": "洋人的信", "from": "传教士", "sense": "蜡味", "note": "画着一只老鼠和一条船", "supports": ["h1", "h2"] },
    { "id": "f7", "name": "烧剩的纸钱", "from": "街口", "sense": "焦味", "note": "有人在送瘟神", "supports": ["h2", "h4"] },
    { "id": "f8", "name": "城墙上的告示", "from": "官府", "sense": "浆糊味", "note": "「九门出尸，毋得藏匿」", "supports": ["h1"] },
    { "id": "f9", "name": "更夫的梆子", "from": "更夫", "sense": "木声", "note": "陈三说：敲给活人听", "supports": ["h4"] },
    { "id": "f10", "name": "寺里的香灰", "from": "寺里和尚", "sense": "香火味", "note": "有人求瘟神收手", "supports": ["h1", "h4"] },
    { "id": "f11", "name": "血布条", "from": "官差", "sense": "铁腥味", "note": "从门缝里扯出来的", "supports": ["h2", "h4"] },
    { "id": "f12", "name": "钥匙的泥模", "from": "官府", "sense": "铜腥味", "note": "开城门的，还是开仓的？", "supports": ["h1", "h4"] }
  ]
}
""")
