// Verified bilingual content & metadata for KasugaLibNext React website

export const SITE_META = {
  repoUrl: "https://github.com/KasugaLibGroup/KasugaLibNext",
  docsRepoUrl: "https://github.com/KasugaLibGroup/KasugaLib-Documentation",
  version: "1.0.0",
  mcVersion: "1.21.1",
  neoVersion: "21.1.268",
  javaVersion: "21",
  gradleVersion: "8.14.3"
};

export const HERO_CODE_TABS = [
  {
    id: "registry",
    label: { zh: "Registry DSL", en: "Registry DSL" },
    lang: "java",
    filename: "ExampleMod.java — modules/core",
    code: `public static final Registry REGISTRY = KasugaLibRegistry.getRegistryOf(MODID);

public static final CreativeTabReg TAB = new CreativeTabReg("main_tab")
        .title(Component.translatable("itemGroup.examplemod.main_tab"))
        .icon(() -> new ItemStack(ExampleMod.SIGNAL_LAMP.getEntry()))
        .setParent(REGISTRY);

public static final BlockReg<Block> SIGNAL_LAMP = BlockReg.of("signal_lamp", Block::new)
        .strength(2.0f, 3.0f)
        .noOcclusion()
        .withDefaultBlockItem("signal_lamp")
        .configure(CreativeTabModifiers.set(TAB::getResourceLocation))
        .setParent(REGISTRY);`
  },
  {
    id: "lights",
    label: { zh: "WorldLights", en: "WorldLights" },
    lang: "java",
    filename: "WorldLights — modules/modelling",
    code: `WorldDisplayScene scene = new WorldDisplayScene();
WorldLightTarget lamp = scene.add(new WorldLightTarget(
        LightSource.point(0, 3, 0)
                .temperature(2700)
                .intensity(30)
                .range(14)
                .build()));

SceneModels models = SceneModels.open(level);
SceneModels.Entry mount = models.add(scene, new Vec3(10, 64, 10));
lamp.moveBy(2, 0, 0);
scene.transform(new Matrix4f().translation(3, 0, 0).rotateY(0.5f));`
  },
  {
    id: "shader",
    label: { zh: "Shader DSL", en: "Shader DSL" },
    lang: "javascript",
    filename: "prism-scan.js — modules/shader-graal",
    code: `const strength = ShaderParameter.floatParameter(
        "Strength", "Prism scan strength", 0.8, 0, 1);

Shader.fullscreen("showcase:prism_scan", s => {
    const uv = s.letVec2("uv", s.texCoord());
    const strengthExpr = s.exposeFloat(strength);
    const original = s.letVec4("original", s.sampler2D("SceneSampler").sample(uv));
    const glow = s.localVec3("glow", s.vec3(0, 0, 0));
    s.forRange("layer", s.i32(0), s.i32(3), layer => {
        glow.set(glow.get().add(s.vec3(0.2, 0.5, 0.9).mul(strengthExpr)));
    });
    s.fragmentColor(s.vec4(original.rgb().add(glow.get()), original.a()));
});`
  },
  {
    id: "datadriven",
    label: { zh: "Data-Driven v2", en: "Data-Driven v2" },
    lang: "json",
    filename: "data/<modid>/kasuga_lib_content/fsm_blocks.json",
    code: `{
  "blocks": [
    {
      "id": "examplemod:animated_turntable",
      "type": "proxy_model",
      "block_entity": {
        "type": "proxy_model_be",
        "params": {
          "model": "examplemod:models/be/turntable.bbmodel",
          "state_machine": "examplemod:turntable_fsm",
          "lighting_mode": "pbr"
        }
      }
    }
  ]
}`
  }
];

export const PILLARS = {
  zh: [
    {
      id: "core-di",
      title: "声明式注册树与 Micronaut 依赖注入",
      body: "基于 Reg / RegistryGroup / Registry 的祖先优先修饰符传播，让方块、物品、流体、网络 Payload 与服务端配置共享命名空间与条件分发；搭配 Micronaut 4.9.10 编译期 DI 与 @BeanOnlyIn.Client 隔离，零反射启动开销。",
      modules: ":modules:core · :modules:inject · :modules:generator",
      docSlug: "reference/core-registration",
      linkText: "阅读注册参考",
      icon: "tree"
    },
    {
      id: "rendering",
      title: "类型化 Shader DSL、后处理图与世界光源",
      body: "用 Java 或 GraalJS 构建类型安全的 Shader IR 并编译为 GLSL 150，配合托管 MRT 后处理图、多层天空体积云、动态点/面/体积 WorldLights、WBOIT 半透明合成与 GlobalModelBatcher 自动硬件实例化。",
      modules: ":modules:shader · :modules:render-core · :modules:render-opengl",
      docSlug: "reference/effect-rendering",
      linkText: "探索渲染管线",
      icon: "prism"
    },
    {
      id: "modelling",
      title: "多格式模型、骨骼物理与 Proxy Kernel",
      body: "统一接入 .bbmodel、.gltf/.glb、.mmd.zip (PMX)、.obj、.geo.json 与 JE 模型；内置分层 FSM、Caliko IK、vendored Box3D C17 原生布娃娃物理，以及严格隔离 tick 与 frame 的 ProxySession 适配层。",
      modules: ":modules:modelling · :modules:render-core",
      docSlug: "reference/modelling/README",
      linkText: "查看模型与物理",
      icon: "cube"
    },
    {
      id: "datadriven",
      title: "严格数据驱动 v2、事务 VFS 与资源平台",
      body: "明确拆分启动注册期（on_register）与热重载期（on_reload），支持 CSG 几何形状编译与严格预检；底层由事务型 MountTableVfs、SHA-256 资源快照与非阻塞 ScriptTicket 驱动。",
      modules: ":modules:data-driven · :modules:scripting · :modules:formula",
      docSlug: "reference/data-driven/README",
      linkText: "深入数据驱动 v2",
      icon: "layers"
    },
    {
      id: "world-ui",
      title: "世界空间 UI、蓝图分层显示与多机位",
      body: "把原版 Screen 或 LDLib2 / Compose 面板直接挂载到三维世界平面与移动结构上，提供自由光标反投影输入；支持 .litematic / .schem 蓝图逐层展开统计，以及独立多机位与 FBO 离屏输出。",
      modules: ":modules:modelling · :external:uip:ldlib*",
      docSlug: "reference/world-ui-input",
      linkText: "了解世界 UI 与输出",
      icon: "viewport"
    },
    {
      id: "create",
      title: "Create 6 铁路、转向架与移动宿主集成",
      body: "专为 Create 6.0.11 与 Ponder/Flywheel 打造的轨道与转向架注册 DSL（TrackReg / BogeyGroupReg）、多转向架列车车厢、512 格 Contraption LOD，以及支持 Create 装配体与 Sable SubLevel 的 SceneHost。",
      modules: ":modules:create · :modules:iris-compat",
      docSlug: "reference/create-integration",
      linkText: "查看 Create 集成",
      icon: "rail"
    }
  ],
  en: [
    {
      id: "core-di",
      title: "Declarative Registry Tree & Micronaut DI",
      body: "Ancestor-first modifier propagation via Reg, RegistryGroup, and Registry lets blocks, items, fluids, payloads, and configs share namespaces and conditional dispatch — backed by Micronaut 4.9.10 compile-time DI and @BeanOnlyIn.Client isolation.",
      modules: ":modules:core · :modules:inject · :modules:generator",
      docSlug: "reference/core-registration",
      linkText: "Registration Reference",
      icon: "tree"
    },
    {
      id: "rendering",
      title: "Typed Shader DSL, Post-FX Graphs & World Lights",
      body: "Build typed Shader IR in Java or GraalJS compiled to GLSL 150, paired with managed MRT post-processing graphs, multi-layer volumetric clouds, dynamic point/area/volumetric WorldLights, WBOIT, and GlobalModelBatcher instancing.",
      modules: ":modules:shader · :modules:render-core · :modules:render-opengl",
      docSlug: "reference/effect-rendering",
      linkText: "Custom Rendering Spec",
      icon: "prism"
    },
    {
      id: "modelling",
      title: "Multi-Format Models, Physics & Proxy Kernel",
      body: "Load .bbmodel, .gltf/.glb, .mmd.zip (PMX), .obj, .geo.json, and JE models uniformly; animate with layered FSMs, Caliko IK, and vendored Box3D C17 ragdolls behind a strict tick/frame-separated ProxySession boundary.",
      modules: ":modules:modelling · :modules:render-core",
      docSlug: "reference/modelling/README",
      linkText: "Modelling & Physics",
      icon: "cube"
    },
    {
      id: "datadriven",
      title: "Strict Data-Driven v2, Transactional VFS & Scripting",
      body: "Separates startup registration (on_register) from hot reload (on_reload) with CSG shape compilation and strict JSON preflight — powered by transactional MountTableVfs, SHA-256 ResourceSnapshots, and non-blocking ScriptTickets.",
      modules: ":modules:data-driven · :modules:scripting · :modules:formula",
      docSlug: "reference/data-driven/README",
      linkText: "Data-Driven v2 Docs",
      icon: "layers"
    },
    {
      id: "world-ui",
      title: "World-Space UI, Blueprint Display & Multi-Camera",
      body: "Mount Minecraft Screens or LDLib2 / Compose panels in 3D space and moving contraptions with free-cursor ray unprojection, layer-by-layer .litematic/.schem previews, and isolated offscreen FBO camera outputs.",
      modules: ":modules:modelling · :external:uip:ldlib*",
      docSlug: "reference/world-ui-input",
      linkText: "World UI & Output",
      icon: "viewport"
    },
    {
      id: "create",
      title: "Create 6 Railways, Bogeys & Moving Scene Hosts",
      body: "Dedicated DSLs for Create 6.0.11 tracks and bogeys (TrackReg / BogeyGroupReg), multi-bogey carriages, 512-block Contraption LOD, and SceneHosts bridging moving contraptions and Sable SubLevels.",
      modules: ":modules:create · :modules:iris-compat",
      docSlug: "reference/create-integration",
      linkText: "Create Integration",
      icon: "rail"
    }
  ]
};

export const ARCH_NODES = {
  zh: {
    host: {
      badge: "Step 01 · Game Thread",
      title: "Minecraft / Create 宿主与 ProxySession",
      summary: "方块实体、Create 转向架或动态结构不直接拥有独立动画时钟或 FBO，而是通过 ProxyAdapter 向 ProxyRuntime 提交不可变输入并获得唯一 ProxySession。",
      points: [
        "ProxySessionHost 与 ProxyAttachToken 确保每个实例同时仅有一个活跃 Session",
        "ModelPublicationCoordinator 严格封闭模型发布到游戏线程，跨线程读写使用不可变 Snapshot",
        "只在 ManagedAnimationScope 提交成功后执行合法的宿主 writeback"
      ],
      docSlug: "explanation/proxy/README",
      linkLabel: "阅读 Proxy 系统原理 →"
    },
    scope: {
      badge: "Step 02 · Fixed Logic",
      title: "ManagedAnimationScope 与原生物理屏障",
      summary: "所有状态机转移、Formula 表达式、Caliko IK 与 Box3D 刚体求解在固定步长内按严格槽位顺序求值，彻底杜绝渲染帧推进逻辑时间。",
      points: [
        "ModelTickLoop 按 kasuga:apply → kasuga:ik → kasuga:physics → kasuga:anchor 槽位执行",
        "ModelTickLoop.tickSharedPhysics 为共享 Box3D 场景提供跨模型同步屏障",
        "同代 TargetPublication 保证模型所有部件读到一致的 revision 结果"
      ],
      docSlug: "explanation/animation/animation-scope",
      linkLabel: "阅读 AnimationScope 原理 →"
    },
    render: {
      badge: "Step 03 · Render Thread",
      title: "RenderPipeline、Shader DSL 与 GlobalModelBatcher",
      summary: "渲染线程通过 FrameSampleCache 对多机位去重采样，并在 GPU 上传环（GpuUploadRing / MacTboUploadDevice）保护下完成自动硬件实例化绘制。",
      points: [
        "ShaderPreparationScheduler 在后台纯 CPU 将 Java/GraalJS DSL 编译为 GLSL 150",
        "GlobalModelBatcher 按 BatchKey 分组并以 glDrawElementsInstanced 自动合批",
        "WorldLights 与多层体积云复用受管 MRT 后处理图，兼容 Iris ABI 运行期探测"
      ],
      docSlug: "explanation/threads",
      linkLabel: "阅读线程模型与渲染环 →"
    },
    resources: {
      badge: "Step 04 · VFS & Scripts",
      title: "MountTableVfs、数据驱动 v2 与 ScriptTicket",
      summary: "MountTableVfs 提供可回滚的跨挂载写入事务与 SHA-256 变更监听；V8/Javet 脚本运行在独占 ScriptThread，主线程通过有界 MPSC 环异步投递 ScriptTicket。",
      points: [
        "DataDrivenBuildPipeline 在 STRICT 模式下执行拓扑预检与 JSON Pointer 精确定位",
        "ScriptSubmissionRing（容量 1024）每批最多处理 64 请求 / 2 ms 预算，永不阻塞游戏线程",
        "ResourceCoordinator 先在后台捕获不可变快照，再原子发布新代并退役旧代"
      ],
      docSlug: "reference/resource-platform",
      linkLabel: "阅读统一资源平台与 Ticket →"
    }
  },
  en: {
    host: {
      badge: "Step 01 · Game Thread",
      title: "Minecraft / Create Host & ProxySession",
      summary: "Block entities, Create bogeys, and contraptions never spin up ad-hoc clocks or FBOs. Adapters submit typed inputs to ProxyRuntime and receive a single authoritative ProxySession.",
      points: [
        "ProxySessionHost & ProxyAttachToken guarantee at most one live Session per host element",
        "ModelPublicationCoordinator confines model lifecycle to the game thread with immutable Snapshots",
        "Host writeback executes only after a successful ManagedAnimationScope commit"
      ],
      docSlug: "explanation/proxy/README",
      linkLabel: "Read Proxy Architecture →"
    },
    scope: {
      badge: "Step 02 · Fixed Logic",
      title: "ManagedAnimationScope & Physics Barrier",
      summary: "Layered FSM transitions, Formula expressions, Caliko IK, and Box3D ragdoll steps execute in deterministic slot order — rendering never advances logical clocks.",
      points: [
        "ModelTickLoop evaluates kasuga:apply → kasuga:ik → kasuga:physics → kasuga:anchor in fixed order",
        "ModelTickLoop.tickSharedPhysics synchronizes shared Box3D worlds across multiple instances",
        "Atomic TargetPublication ensures every model part samples the exact same revision"
      ],
      docSlug: "explanation/animation/animation-scope",
      linkLabel: "Read AnimationScope Design →"
    },
    render: {
      badge: "Step 03 · Render Thread",
      title: "RenderPipeline, Shader DSL & GlobalModelBatcher",
      summary: "Render passes deduplicate pose sampling via FrameSampleCache and stream matrices into non-blocking GpuUploadRings (with macOS TBO orphaning) for instanced OpenGL draws.",
      points: [
        "ShaderPreparationScheduler translates Java/GraalJS Shader IR to GLSL 150 on background CPU pools",
        "GlobalModelBatcher groups compatible draws by BatchKey into glDrawElementsInstanced",
        "WorldLights and volumetric clouds compose inside managed MRT graphs with runtime Iris ABI probing"
      ],
      docSlug: "explanation/threads",
      linkLabel: "Read Threading & Upload Rings →"
    },
    resources: {
      badge: "Step 04 · VFS & Scripts",
      title: "MountTableVfs, Data-Driven v2 & ScriptTickets",
      summary: "MountTableVfs delivers atomic multi-mount write transactions and SHA-256 polling; V8/Javet engines run confined to ScriptThreads while game ticks submit non-blocking ScriptTickets.",
      points: [
        "DataDrivenBuildPipeline runs STRICT topological validation with JSON Pointer error reporting",
        "ScriptSubmissionRing (capacity 1024) drains up to 64 requests / 2 ms budget without blocking ticks",
        "ResourceCoordinator prepares immutable ResourceSnapshots off-thread before atomic generation swap"
      ],
      docSlug: "reference/resource-platform",
      linkLabel: "Read Resource Platform & Tickets →"
    }
  }
};

export const MODULES_CATALOG = [
  {
    coord: ":modules:library",
    categories: ["core"],
    side: "COMMON + CLIENT",
    zh: "聚合分发入口，将核心、注入、数据驱动、模型、渲染、Create 与脚本打包为单一 kasuga-library-*-all.jar。",
    en: "Unified distribution bundle packaging core, inject, data-driven, modelling, rendering, Create, and scripting into kasuga-library-*-all.jar.",
    docSlug: "reference/library-packaging"
  },
  {
    coord: ":modules:core",
    categories: ["core"],
    side: "COMMON + CLIENT",
    zh: "提供 Reg / RegistryGroup 声明式注册树、网络 RPC、SavedSystem、事务型 VFS、ResourceSystem 与内容子系统。",
    en: "Declarative Reg / RegistryGroup registration tree, network RPC, SavedSystem, transactional VFS, ResourceSystem, and content subsystems.",
    docSlug: "reference/core-registration"
  },
  {
    coord: ":modules:inject",
    categories: ["core"],
    side: "COMMON",
    zh: "封装 Micronaut 4.9.10 编译期 DI、@BeanOnlyIn 物理端隔离、Configurable 自动配置与按维度 Saved<T> 注入。",
    en: "Micronaut 4.9.10 compile-time DI, @BeanOnlyIn physical side isolation, Configurable wiring, and per-dimension Saved<T> injection.",
    docSlug: "reference/inject"
  },
  {
    coord: ":modules:utils",
    categories: ["core"],
    side: "JVM",
    zh: "纯基础工具库：条件 Mixin 门控、代码生成标记注解、LazyRecomputable、Glob 路径匹配与 Gson 绑定。",
    en: "Core utility belt: conditional Mixin gating, codegen annotations, LazyRecomputable, Glob matchers, and GsonBindings.",
    docSlug: "reference/utils"
  },
  {
    coord: ":modules:data-driven",
    categories: ["data"],
    side: "COMMON",
    zh: "JSON 数据驱动注册与 /reload 管线，支持 STRICT 多来源预检、TypeHandler、CSG 几何编译与 proxy_model 工厂。",
    en: "JSON data-driven registration & /reload pipeline with STRICT multi-source preflight, TypeHandlers, CSG shapes, and proxy_model factories.",
    docSlug: "reference/data-driven/README"
  },
  {
    coord: ":modules:modelling",
    categories: ["rendering", "modelling"],
    side: "CLIENT + COLLISION",
    zh: "多格式模型加载（.bbmodel/.gltf/.mmd.zip/.obj/.geo.json）、FSM、Box3D 物理、WorldLights、体积云、世界 UI 与多机位输出。",
    en: "Multi-format model loaders, FSM, Box3D physics, WorldLights, volumetric clouds, world UI, blueprint display, and multi-camera outputs.",
    docSlug: "reference/modelling/README"
  },
  {
    coord: ":modules:render-core",
    categories: ["rendering", "modelling"],
    side: "PURE JVM",
    zh: "图形 API 无关核心（严格零 MC/LWJGL 依赖）：UML 模型/骨骼图、Caliko 1.3.8 IK、Proxy Kernel 与 ManagedAnimationScope。",
    en: "Graphics-API-agnostic core (enforced zero MC/LWJGL deps): UML models, Caliko 1.3.8 IK, Proxy Kernel, and ManagedAnimationScope.",
    docSlug: "reference/uml-render-framework"
  },
  {
    coord: ":modules:render-opengl",
    categories: ["rendering"],
    side: "LWJGL 3.3.3",
    zh: "基于 LWJGL OpenGL 的渲染后端实现与非阻塞 GPU 上传环（含 macOS TBO orphan 特化与独立 headless GL 回归）。",
    en: "LWJGL OpenGL backend implementation with non-blocking GPU upload rings, macOS TBO orphaning, and headless GL harness.",
    docSlug: "reference/rendering-backends"
  },
  {
    coord: ":modules:shader",
    categories: ["rendering"],
    side: "PURE JVM",
    zh: "类型化 Java Shader DSL 与 IR 编译器，输出 GLSL 150 与 MC core-shader JSON，支持跨阶段校验与 ShaderParameter。",
    en: "Typed Java Shader DSL and IR compiler targeting GLSL 150 + MC core-shader JSON with stage validation and ShaderParameters.",
    docSlug: "reference/shader-dsl"
  },
  {
    coord: ":modules:shader-graal",
    categories: ["rendering", "data"],
    side: "JVM + GRAALJS",
    zh: "可选 GraalJS 24.1.2 脚本化 Shader 前端，在沙箱执行预算内构建完全一致的类型化 ShaderProgram。",
    en: "Optional GraalJS 24.1.2 Shader DSL frontend compiling JavaScript shader definitions with statement-budget sandboxing.",
    docSlug: "reference/shader-dsl"
  },
  {
    coord: ":modules:iris-compat",
    categories: ["rendering", "ecosystem"],
    side: "CLIENT OPT",
    zh: "隔离的 Iris 1.8.14 / Sodium 0.8.14 兼容层，启动期通过 ASM 字节码探测门控并在不兼容时优雅降级。",
    en: "Isolated Iris 1.8.14 / Sodium 0.8.14 adapter using startup ASM ABI probing with graceful fallback when shaders mismatch.",
    docSlug: "reference/iris-compat"
  },
  {
    coord: ":modules:create",
    categories: ["ecosystem"],
    side: "COMMON + CLIENT",
    zh: "Create 6 轨道与转向架注册 DSL、多转向架列车车厢、垂直姿态、Contraption 宿主与 Sable SubLevel 适配。",
    en: "Create 6 track & bogey DSLs, multi-bogey train carriages, posture control, Contraption hosts, and Sable SubLevel integration.",
    docSlug: "reference/create-integration"
  },
  {
    coord: ":modules:scripting",
    categories: ["data"],
    side: "COMMON",
    zh: "引擎无关脚本运行时：package.toml 包发现、独占 ScriptThread 事件循环、Timer 与非阻塞 ScriptTicket。",
    en: "Engine-agnostic scripting host: package.toml discovery, thread-confined ScriptThreads, timers, and non-blocking ScriptTickets.",
    docSlug: "reference/scripting"
  },
  {
    coord: ":modules:formula",
    categories: ["data", "modelling"],
    side: "PURE JVM",
    zh: "零 Minecraft 依赖的算术与布尔逻辑表达式求值引擎，驱动 Blockbench data_points 与动画条件表达式。",
    en: "Zero-dependency arithmetic and boolean formula evaluator powering Blockbench data_points and animation conditions.",
    docSlug: "reference/formula/README"
  },
  {
    coord: ":modules:gradle-plugin",
    categories: ["tooling"],
    side: "GRADLE BUILD",
    zh: "提供 builder.kasuga.monorepo / generator / resource-compiler / shader 四大构建插件与 Shadow 转换器。",
    en: "Provides builder.kasuga.monorepo, generator, resource-compiler, and shader Gradle plugins plus Micronaut Shadow transformer.",
    docSlug: "reference/gradle-and-codegen"
  },
  {
    coord: ":modules:generator",
    categories: ["tooling"],
    side: "BUILD TIME",
    zh: "基于 JavaParser 3.27.1 的代码生成器，展开 @RegGenerator 修饰器链与 RpcV0-V10 / RpcR0-R10 接口。",
    en: "JavaParser 3.27.1 code generator expanding @RegGenerator fluent modifier chains and RpcV0-V10 / RpcR0-R10 stubs.",
    docSlug: "reference/gradle-and-codegen"
  },
  {
    coord: ":external:slp:javet",
    categories: ["data", "ecosystem"],
    side: "OPT MOD",
    zh: "独立伴生模组 kasuga_lib_javet：接入 Javet 5.0.1 V8 JavaScript 引擎与按平台自动下载器。",
    en: "Optional companion mod kasuga_lib_javet wiring Javet 5.0.1 V8 runtime with platform native library downloader.",
    docSlug: "reference/scripting"
  },
  {
    coord: ":external:uip:ldlib*",
    categories: ["rendering", "ecosystem"],
    side: "CLIENT OPT",
    zh: "LDLib2 2.2.44、LDLib2 Compose（Kotlin 2.1）与 ModernUI 的世界空间面板与模型预览适配模组。",
    en: "World-space panel and model preview adapters for LDLib2 2.2.44, LDLib2 Compose (Kotlin 2.1), and ModernUI.",
    docSlug: "reference/ldlib-compose"
  }
];

export const BENCHMARKS = {
  zh: [
    { label: "VFS 10,000 文件树单次 1 KiB 事务", detail: "34.68 ms → 0.46 ms（Apple M3 Max / Java 21）", metric: "75× 加速", fill: "92%" },
    { label: "VFS 64 MiB 分块写入堆分配", detail: "192 MiB → 0.069 MiB 峰值瞬态分配", metric: "99.96% ↓", fill: "98%" },
    { label: "已挂载 10,000 文件 ZIP 重适配", detail: "11.91 ms → 0.0011 ms（同句柄共享索引）", metric: "10,800×", fill: "96%" },
    { label: "模型组装热缓存查询（RibbonDress）", detail: "21,397 顶点 · 263 骨骼（已有请求 p50）", metric: "0.041 µs", fill: "95%" },
    { label: "Nebula 曲速演示 4K60 MRT 管线", detail: "3× RGBA16F G-Buffer + 体积光散射 + 共享时钟", metric: "3840×2160@60", fill: "88%" }
  ],
  en: [
    { label: "VFS 10,000-file tree single 1 KiB tx", detail: "34.68 ms → 0.46 ms (Apple M3 Max / Java 21)", metric: "75× faster", fill: "92%" },
    { label: "VFS 64 MiB chunked write heap alloc", detail: "192 MiB → 0.069 MiB transient allocation", metric: "99.96% ↓", fill: "98%" },
    { label: "Mounted 10,000-file ZIP re-adaptation", detail: "11.91 ms → 0.0011 ms (shared ZipFile index)", metric: "10,800×", fill: "96%" },
    { label: "Model assembly hot cache hit (RibbonDress)", detail: "21,397 vertices · 263 bones (median lookup)", metric: "0.041 µs", fill: "95%" },
    { label: "Nebula Warp Demo 4K60 MRT Pipeline", detail: "3× RGBA16F G-Buffer + volume march + shared clock", metric: "3840×2160@60", fill: "88%" }
  ]
};
