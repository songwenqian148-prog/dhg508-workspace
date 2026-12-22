"""Scaffold a minimal UE5 C++ project for the Louxiang core logic (no engine needed to create files)."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年-ue"
ROOT.mkdir(parents=True, exist_ok=True)


def w(rel, text):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8", newline="")
    print("wrote", rel)


w("LouxiangUE.uproject", """{
  "FileVersion": 3,
  "EngineAssociation": "5.3",
  "Category": "",
  "Description": "Louxiang: a rat's fragment archive (one chapter).",
  "Modules": [
    {
      "Name": "LouxiangUE",
      "Type": "Runtime",
      "LoadingPhase": "Default",
      "AdditionalDependencies": ["Engine", "CoreUObject"]
    }
  ]
}
""")

w("Source/LouxiangUE.Target.cs", """using UnrealBuildTool;
using System.Collections.Generic;

public class LouxiangUETarget : TargetRules
{
    public LouxiangUETarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.V4;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_3;
        ExtraModuleNames.Add("LouxiangUE");
    }
}
""")

w("Source/LouxiangUEEditor.Target.cs", """using UnrealBuildTool;
using System.Collections.Generic;

public class LouxiangUEEditorTarget : TargetRules
{
    public LouxiangUEEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V4;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_3;
        ExtraModuleNames.Add("LouxiangUE");
    }
}
""")

w("Source/LouxiangUE/LouxiangUE.Build.cs", """using UnrealBuildTool;

public class LouxiangUE : ModuleRules
{
    public LouxiangUE(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

        PublicDependencyModuleNames.AddRange(new string[]
        {
            "Core", "CoreUObject", "Engine", "InputCore",
            "HTTP", "Json", "JsonUtilities"
        });

        PrivateDependencyModuleNames.AddRange(new string[] { });
    }
}
""")

w("Source/LouxiangUE/Public/LouxiangUE.h", """#pragma once

#include "CoreMinimal.h"
""")

w("Source/LouxiangUE/Private/LouxiangUE.cpp", """#include "LouxiangUE.h"
#include "Modules/ModuleManager.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, LouxiangUE, "LouxiangUE");
""")

w("Source/LouxiangUE/Public/LouxiangTypes.h", """#pragma once

#include "CoreMinimal.h"
#include "LouxiangTypes.generated.h"

/** 一块碎片：谁留下的、什么味道、能支持哪种说法。 */
USTRUCT(BlueprintType)
struct FFragment
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Id;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Name;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString From;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Sense;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Note;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) TArray<FString> Supports;
};

/** 一种说法：需要几块、来源要够几类。 */
USTRUCT(BlueprintType)
struct FHypothesis
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Id;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) FString Title;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) int32 Need = 3;
    UPROPERTY(EditAnywhere, BlueprintReadWrite) TArray<FString> Sources;
};

USTRUCT(BlueprintType)
struct FHypothesisProgress
{
    GENERATED_BODY()

    UPROPERTY(BlueprintReadOnly) FString Id;
    UPROPERTY(BlueprintReadOnly) FString Title;
    UPROPERTY(BlueprintReadOnly) int32 Count = 0;
    UPROPERTY(BlueprintReadOnly) int32 Need = 3;
    UPROPERTY(BlueprintReadOnly) TArray<FString> Sources;
    UPROPERTY(BlueprintReadOnly) bool bDone = false;
    UPROPERTY(BlueprintReadOnly) int32 Missing = 0;
};

USTRUCT(BlueprintType)
struct FMainline
{
    GENERATED_BODY()

    UPROPERTY(BlueprintReadOnly) FString Id;
    UPROPERTY(BlueprintReadOnly) FString Title;
    UPROPERTY(BlueprintReadOnly) FString Line;
};
""")

w("Source/LouxiangUE/Public/CollectionSubsystem.h", """#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "LouxiangTypes.h"
#include "CollectionSubsystem.generated.h"

/** 鼠的收集：碎片表、说法表、已叼回的 id、按说法的进度。 */
UCLASS(BlueprintType)
class LOUXIANGUE_API UCollectionSubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()

public:
    UFUNCTION(BlueprintCallable, Category = "Louxiang")
    void ResetTables();

    UFUNCTION(BlueprintCallable, Category = "Louxiang")
    void AddFragment(const FFragment& Fragment);

    UFUNCTION(BlueprintCallable, Category = "Louxiang")
    void AddHypothesis(const FHypothesis& Hypothesis);

    UFUNCTION(BlueprintCallable, Category = "Louxiang")
    bool Collect(const FString& FragmentId);

    UFUNCTION(BlueprintPure, Category = "Louxiang")
    int32 GetFoundCount() const { return CollectedIds.Num(); }

    UFUNCTION(BlueprintPure, Category = "Louxiang")
    int32 GetTotalCount() const { return Fragments.Num(); }

    UFUNCTION(BlueprintPure, Category = "Louxiang")
    TArray<FHypothesisProgress> GetAllProgress() const;

    const TArray<FFragment>& GetFragments() const { return Fragments; }
    const TArray<FString>& GetCollectedIds() const { return CollectedIds; }
    const FFragment* FindFragment(const FString& Id) const;

private:
    UPROPERTY() TArray<FFragment> Fragments;
    UPROPERTY() TArray<FHypothesis> Hypotheses;
    UPROPERTY() TArray<FString> CollectedIds;

    FHypothesisProgress ProgressFor(const FHypothesis& Hypothesis) const;
};
""")

w("Source/LouxiangUE/Private/CollectionSubsystem.cpp", """#include "CollectionSubsystem.h"

void UCollectionSubsystem::ResetTables()
{
    Fragments.Reset();
    Hypotheses.Reset();
    CollectedIds.Reset();
}

void UCollectionSubsystem::AddFragment(const FFragment& Fragment)
{
    if (!Fragment.Id.IsEmpty())
    {
        Fragments.Add(Fragment);
    }
}

void UCollectionSubsystem::AddHypothesis(const FHypothesis& Hypothesis)
{
    if (!Hypothesis.Id.IsEmpty())
    {
        Hypotheses.Add(Hypothesis);
    }
}

bool UCollectionSubsystem::Collect(const FString& FragmentId)
{
    if (FragmentId.IsEmpty() || CollectedIds.Contains(FragmentId)) return false;
    if (FindFragment(FragmentId) == nullptr) return false;
    CollectedIds.Add(FragmentId);
    return true;
}

const FFragment* UCollectionSubsystem::FindFragment(const FString& Id) const
{
    return Fragments.FindByPredicate([&Id](const FFragment& F) { return F.Id == Id; });
}

FHypothesisProgress UCollectionSubsystem::ProgressFor(const FHypothesis& Hypothesis) const
{
    FHypothesisProgress P;
    P.Id = Hypothesis.Id;
    P.Title = Hypothesis.Title;
    P.Need = Hypothesis.Need;

    for (const FString& Id : CollectedIds)
    {
        const FFragment* F = FindFragment(Id);
        if (!F || !F->Supports.Contains(Hypothesis.Id)) continue;
        ++P.Count;
        if (!P.Sources.Contains(F->From))
        {
            P.Sources.Add(F->From);
        }
    }

    P.bDone = P.Count >= Hypothesis.Need;
    P.Missing = FMath::Max(0, Hypothesis.Need - P.Count);
    return P;
}

TArray<FHypothesisProgress> UCollectionSubsystem::GetAllProgress() const
{
    TArray<FHypothesisProgress> Out;
    for (const FHypothesis& H : Hypotheses)
    {
        Out.Add(ProgressFor(H));
    }
    return Out;
}
""")

w("Source/LouxiangUE/Public/MainlineResolver.h", """#pragma once

#include "CoreMinimal.h"
#include "LouxiangTypes.h"

class UCollectionSubsystem;

/** 三条主线 + 「两种都成立」+「什么都没拼出来」。 */
class LOUXIANGUE_API FMainlineResolver
{
public:
    static FMainline Resolve(const UCollectionSubsystem* Collection);
};
""")

w("Source/LouxiangUE/Private/MainlineResolver.cpp", """#include "MainlineResolver.h"
#include "CollectionSubsystem.h"

FMainline FMainlineResolver::Resolve(const UCollectionSubsystem* Collection)
{
    FMainline M;
    if (!Collection)
    {
        M.Id = TEXT("none");
        M.Title = TEXT("什么都没拼出来");
        M.Line = TEXT("它什么都没叼回来。");
        return M;
    }

    const TArray<FHypothesisProgress> All = Collection->GetAllProgress();
    TArray<FHypothesisProgress> Done;
    for (const FHypothesisProgress& P : All)
    {
        if (P.bDone) Done.Add(P);
    }

    if (Done.Num() >= 2)
    {
        M.Id = TEXT("split");
        M.Title = TEXT("两种说法同时成立");
        M.Line = TEXT("它们互相打架，谁也没法证明对方是假的。");
        return M;
    }

    if (Done.Num() == 1)
    {
        const FHypothesisProgress& P = Done[0];
        M.Id = FString::Printf(TEXT("single-%s"), *P.Id);
        if (P.Id == TEXT("h1")) M.Title = TEXT("史记线：藏孤复仇");
        else if (P.Id == TEXT("h2")) M.Title = TEXT("左传线：没有孤儿");
        else if (P.Id == TEXT("h3")) M.Title = TEXT("杂剧线：药箱换子");
        else if (P.Id == TEXT("h4")) M.Title = TEXT("别线：根本没有孤儿");
        else M.Title = TEXT("只有一种说法成立");
        M.Line = FString::Printf(TEXT("「%s」——碎片只够撑起这一种。"), *P.Title);
        return M;
    }

    M.Id = TEXT("none");
    M.Title = TEXT("什么都没拼出来");
    M.Line = TEXT("它叼回了一些东西，可凑不成一种说法。");
    return M;
}
""")

w("Source/LouxiangUE/Public/ReconstructClient.h", """#pragma once

#include "CoreMinimal.h"
#include "UObject/Object.h"
#include "ReconstructClient.generated.h"

class UCollectionSubsystem;

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnReconstructionDone, const FString&, Text, const FString&, Source);

/** AI 杜撰客户端：把已收集的碎片发给 Worker，拿回一段基于游戏内容的杜撰。 */
UCLASS(BlueprintType)
class LOUXIANGUE_API UReconstructClient : public UObject
{
    GENERATED_BODY()

public:
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Louxiang")
    FString Endpoint = TEXT("https://louxiang.louxiang.workers.dev/api/reconstruct");

    UPROPERTY(BlueprintAssignable, Category = "Louxiang")
    FOnReconstructionDone OnDone;

    UFUNCTION(BlueprintCallable, Category = "Louxiang")
    void Request(UCollectionSubsystem* Collection);

    UFUNCTION(BlueprintPure, Category = "Louxiang")
    static FString LocalDraft(const UCollectionSubsystem* Collection);

private:
    void HandleResponse(FString Body, bool bOk);
    TSharedPtr<class IHttpRequest, ESPMode::ThreadSafe> Pending;
};
""")

w("Source/LouxiangUE/Private/ReconstructClient.cpp", """#include "ReconstructClient.h"
#include "CollectionSubsystem.h"
#include "MainlineResolver.h"
#include "HttpModule.h"
#include "Interfaces/IHttpRequest.h"
#include "Interfaces/IHttpResponse.h"
#include "Dom/JsonObject.h"
#include "Serialization/JsonSerializer.h"
#include "Serialization/JsonWriter.h"

void UReconstructClient::Request(UCollectionSubsystem* Collection)
{
    if (!Collection) return;

    const FMainline M = FMainlineResolver::Resolve(Collection);

    TSharedPtr<FJsonObject> Root = MakeShared<FJsonObject>();
    Root->SetStringField(TEXT("chapter"), TEXT("一章"));

    TSharedPtr<FJsonObject> MainObj = MakeShared<FJsonObject>();
    MainObj->SetStringField(TEXT("title"), M.Title);
    Root->SetObjectField(TEXT("mainline"), MainObj);

    TArray<TSharedPtr<FJsonValue>> Frags;
    for (const FString& Id : Collection->GetCollectedIds())
    {
        const FFragment* F = Collection->FindFragment(Id);
        if (!F) continue;
        TSharedPtr<FJsonObject> Obj = MakeShared<FJsonObject>();
        Obj->SetStringField(TEXT("name"), F->Name);
        Obj->SetStringField(TEXT("from"), F->From);
        Obj->SetStringField(TEXT("note"), F->Note);
        Frags.Add(MakeShared<FJsonValueObject>(Obj));
    }
    Root->SetArrayField(TEXT("fragments"), Frags);

    TSharedPtr<FJsonObject> Wrapper = MakeShared<FJsonObject>();
    Wrapper->SetObjectField(TEXT("record"), Root);

    FString Payload;
    const TSharedRef<TJsonWriter<>> Writer = TJsonWriterFactory<>::Create(&Payload);
    FJsonSerializer::Serialize(Wrapper.ToSharedRef(), Writer);

    const TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Req = FHttpModule::Get().CreateRequest();
    Req->SetURL(Endpoint);
    Req->SetVerb(TEXT("POST"));
    Req->SetHeader(TEXT("Content-Type"), TEXT("application/json"));
    Req->SetContentAsString(Payload);

    TWeakObjectPtr<UReconstructClient> WeakThis(this);
    Req->OnProcessRequestComplete().BindLambda(
        [WeakThis](FHttpRequestPtr, FHttpResponsePtr Response, bool bConnected)
        {
            if (!WeakThis.IsValid()) return;
            const bool bOk = bConnected && Response.IsValid() && Response->GetResponseCode() == 200;
            const FString Body = Response.IsValid() ? Response->GetContentAsString() : FString();
            WeakThis->HandleResponse(Body, bOk);
        });

    Pending = Req;
    Req->ProcessRequest();
}

void UReconstructClient::HandleResponse(FString Body, bool bOk)
{
    FString Text;
    FString Source = TEXT("local");

    if (bOk)
    {
        TSharedPtr<FJsonObject> Json;
        const TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(Body);
        if (FJsonSerializer::Deserialize(Reader, Json) && Json.IsValid())
        {
            Json->TryGetStringField(TEXT("text"), Text);
            if (!Text.IsEmpty()) Source = TEXT("llm");
        }
    }

    if (Text.IsEmpty())
    {
        Text = TEXT("（本地杜撰，未调用模型）它把几块碎片拖回窝里。人后来讲这段事时，选了其中几块当证据。");
    }

    OnDone.Broadcast(Text, Source);
}

FString UReconstructClient::LocalDraft(const UCollectionSubsystem* Collection)
{
    if (!Collection) return TEXT("它什么都没叼回来。");
    FString Names;
    const TArray<FString>& Ids = Collection->GetCollectedIds();
    for (int32 i = 0; i < Ids.Num() && i < 6; ++i)
    {
        const FFragment* F = Collection->FindFragment(Ids[i]);
        if (!F) continue;
        if (!Names.IsEmpty()) Names += TEXT("、");
        Names += F->Name;
    }
    if (Names.IsEmpty()) Names = TEXT("几块说不清的东西");
    return FString::Printf(TEXT("（本地杜撰）它把%s拖回窝里。人后来讲这段事时，选了其中几块当证据。"), *Names);
}
""")

w("Source/LouxiangUE/Private/Tests/MainlineTests.cpp", """#include "Misc/AutomationTest.h"
#include "CollectionSubsystem.h"
#include "MainlineResolver.h"

#if WITH_DEV_AUTOMATION_TESTS

static UCollectionSubsystem* MakeCollection(UObject* Outer)
{
    UCollectionSubsystem* C = NewObject<UCollectionSubsystem>(Outer);
    C->ResetTables();

    auto AddF = [C](const TCHAR* Id, const TCHAR* From, const TCHAR* Support)
    {
        FFragment F;
        F.Id = Id;
        F.Name = Id;
        F.From = From;
        F.Supports.Add(Support);
        C->AddFragment(F);
    };
    AddF(TEXT("f1"), TEXT("太医院抄本"), TEXT("h1"));
    AddF(TEXT("f2"), TEXT("官府"), TEXT("h1"));
    AddF(TEXT("f3"), TEXT("史官"), TEXT("h1"));
    AddF(TEXT("f4"), TEXT("后宫"), TEXT("h2"));
    AddF(TEXT("f5"), TEXT("市井"), TEXT("h2"));
    AddF(TEXT("f6"), TEXT("下宫"), TEXT("h2"));

    FHypothesis H1; H1.Id = TEXT("h1"); H1.Title = TEXT("史记：藏孤复仇"); H1.Need = 3; C->AddHypothesis(H1);
    FHypothesis H2; H2.Id = TEXT("h2"); H2.Title = TEXT("左传：没有孤儿"); H2.Need = 3; C->AddHypothesis(H2);
    return C;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FMainlineEmptyTest, "Louxiang.Mainline.Empty",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FMainlineEmptyTest::RunTest(const FString& Parameters)
{
    UCollectionSubsystem* C = MakeCollection(GetTransientPackage());
    const FMainline M = FMainlineResolver::Resolve(C);
    TestEqual(TEXT("empty mainline"), M.Id, FString(TEXT("none")));
    return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FMainlineSingleTest, "Louxiang.Mainline.Single",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FMainlineSingleTest::RunTest(const FString& Parameters)
{
    UCollectionSubsystem* C = MakeCollection(GetTransientPackage());
    C->Collect(TEXT("f1"));
    C->Collect(TEXT("f2"));
    C->Collect(TEXT("f3"));
    const FMainline M = FMainlineResolver::Resolve(C);
    TestEqual(TEXT("single mainline"), M.Id, FString(TEXT("single-h1")));
    TestEqual(TEXT("single title"), M.Title, FString(TEXT("史记线：藏孤复仇")));
    return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FMainlineSplitTest, "Louxiang.Mainline.Split",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FMainlineSplitTest::RunTest(const FString& Parameters)
{
    UCollectionSubsystem* C = MakeCollection(GetTransientPackage());
    for (const TCHAR* Id : { TEXT("f1"), TEXT("f2"), TEXT("f3"), TEXT("f4"), TEXT("f5"), TEXT("f6") })
    {
        C->Collect(Id);
    }
    const FMainline M = FMainlineResolver::Resolve(C);
    TestEqual(TEXT("split mainline"), M.Id, FString(TEXT("split")));
    return true;
}

#endif
""")

w("Config/DefaultEngine.ini", """[/Script/EngineSettings.GameMapsSettings]
GameDefaultMap=/Game/Maps/Main.Main
EditorStartupMap=/Game/Maps/Main.Main

[/Script/Engine.RendererSettings]
r.DefaultFeature.AutoExposure=False
""")

w("Config/DefaultGame.ini", """[/Script/EngineSettings.GeneralProjectSettings]
ProjectID=8A1B7C2D4E6F8091A2B3C4D5E6F70819
ProjectName=陋巷纪年 UE
CompanyName=Course
""")

w("Content/Data/fragments.json", """{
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

w("README.md", """# 陋巷纪年 · Unreal Engine 5 版（核心逻辑）

把网页版的核心玩法迁到 UE5 的**第一块**：碎片、收集、说法进度、主线判定、AI 杜撰客户端。
没有迁场景、人物、UI——那些必须在编辑器里做。

## 已包含

| 文件 | 作用 |
| --- | --- |
| `Public/LouxiangTypes.h` | `FFragment` / `FHypothesis` / `FHypothesisProgress` / `FMainline` |
| `Public/CollectionSubsystem.h` | `UGameInstanceSubsystem`：碎片表、收集、按说法统计 |
| `Private/MainlineResolver.cpp` | 三条主线（史记/左传/杂剧）+ 双线 + 空 |
| `Private/ReconstructClient.cpp` | `FHttpModule` 调 `/api/reconstruct`，失败回落本地模板 |
| `Private/Tests/MainlineTests.cpp` | 3 条 Automation Test |
| `Content/Data/fragments.json` | 12 块碎片，与网页版同数据 |

## 打开与编译

1. 安装 **UE 5.3**（G 盘；引擎 35–50 GB）
2. 右键 `LouxiangUE.uproject` → **Generate Visual Studio project files**
3. 用 Visual Studio 2022 打开 `LouxiangUE.sln`，编译 **Development Editor**
4. 或直接双击 `.uproject`，让编辑器编译

> 工程名必须 ASCII：`LouxiangUE`。中文只出现在显示名与文件内容里。

## 跑测试

`Window > Test Automation` → 勾选 `Louxiang` → Start Tests，应看到 3 条绿：

- `Louxiang.Mainline.Empty`
- `Louxiang.Mainline.Single`
- `Louxiang.Mainline.Split`

## 接进蓝图

1. 新建 `BP_GameMode`，在 `BeginPlay` 里取 `CollectionSubsystem`
2. 调 `AddFragment` / `AddHypothesis` 填表（也可以从 `fragments.json` 读）
3. 鼠碰到碎片时调 `Collect(Id)`
4. 章末调 `ReconstructClient->Request(Collection)`，绑 `OnDone` 显示文本

## 还没做

- 场景与一条街（Landscape / Instanced Static Mesh）
- 鼠与人物的骨骼、动画、控制
- 案板 / 史册 / 判词 UI（UMG）
- 存档、成就、支线
- 打包与分发（UE5 没有 HTML5 导出；网页要 Pixel Streaming）
""")

print("done")
