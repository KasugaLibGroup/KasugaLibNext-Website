import { useMemo, useState } from "react";
import { CodeTabs } from "./CodeTabs.jsx";

function sanitizeModId(val) {
  const cleaned = (val || "examplemod").toLowerCase().replace(/[^a-z0-9_]/g, "");
  return /^[a-z]/.test(cleaned) ? cleaned.slice(0, 32) : `mod_${cleaned.slice(0, 28)}`;
}

function sanitizeGroup(val) {
  const cleaned = (val || "com.example.examplemod").toLowerCase().replace(/[^a-z0-9_.]/g, "");
  return cleaned || "com.example.examplemod";
}

export function ModStarter({ lang }) {
  const isZh = lang === "zh";
  const [rawModId, setRawModId] = useState("examplemod");
  const [rawGroupId, setRawGroupId] = useState("com.example.examplemod");
  const [buildMode, setBuildMode] = useState("composite");
  const [features, setFeatures] = useState(() => new Set(["world-lights", "data-driven"]));

  const toggleFeature = (key) => {
    setFeatures((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const tabItems = useMemo(() => {
    const modId = sanitizeModId(rawModId);
    const groupId = sanitizeGroup(rawGroupId);

    const usesDi = features.has("inject");
    const usesShaderGraal = features.has("shader-graal");
    const usesCreate = features.has("create");
    const usesDataDriven = features.has("data-driven");
    const usesWorldLights = features.has("world-lights");
    const usesJavet = features.has("javet");

    const subs = [`        substitute module('cn.kycraft.lattice:lattice') using project(':modules:library')`];
    if (usesDi) subs.push(`        substitute module('cn.kycraft.lattice:inject') using project(':modules:inject')`);
    if (usesShaderGraal) subs.push(`        substitute module('cn.kycraft.lattice:shader-graal') using project(':modules:shader-graal')`);

    const settingsText =
      buildMode === "composite"
        ? `pluginManagement {\n    repositories {\n        gradlePluginPortal()\n    }\n}\n\nrootProject.name = '${modId}'\n\nincludeBuild('../KasugaLibNext') {\n    dependencySubstitution {\n${subs.join("\n")}\n    }\n}\nincludeBuild('../KasugaLibNext/modules/gradle-plugin')`
        : `pluginManagement {\n    repositories {\n        gradlePluginPortal()\n    }\n}\n\nrootProject.name = '${modId}'`;

    const extraDeps = [];
    if (usesDi) {
      extraDeps.push(
        `\n    // Micronaut 4.9.10 DI (optional, for @Context / @BeanOnlyIn / @Configurable)`,
        `    implementation('cn.kycraft.lattice:inject:1.0.0') { transitive = false }`,
        `    implementation('io.micronaut:micronaut-inject:4.9.10') { exclude group: 'org.slf4j', module: 'slf4j-api' }`,
        `    additionalRuntimeClasspath('io.micronaut:micronaut-inject:4.9.10') { exclude group: 'org.slf4j', module: 'slf4j-api' }`,
        `    additionalRuntimeClasspath('io.micronaut:micronaut-aop:4.9.10') { exclude group: 'org.slf4j', module: 'slf4j-api' }`,
        `    annotationProcessor 'io.micronaut:micronaut-inject-java:4.9.10'`
      );
    }
    if (usesShaderGraal) {
      extraDeps.push(`\n    // GraalJS Shader DSL frontend (optional)`, `    implementation 'cn.kycraft.lattice:shader-graal:1.0.0'`);
    }
    if (usesJavet) {
      extraDeps.push(`\n    // Optional companion mod at runtime: lattice_javet (:external:slp:javet)`);
    }

    const repoNote = buildMode === "local" ? `    mavenLocal()\n` : "";
    const buildText = `plugins {\n    id 'java-library'\n    id 'net.neoforged.moddev' version '2.0.107'\n}\n\nversion = '1.0.0'\ngroup = '${groupId}'\njava.toolchain.languageVersion = JavaLanguageVersion.of(21)\n\nrepositories {\n${repoNote}    mavenCentral()\n    maven { url = 'https://maven.createmod.net' }\n    maven { url = 'https://maven.ithundxr.dev/snapshots' }\n}\n\ndependencies {\n    implementation('cn.kycraft.lattice:lattice:1.0.0') {\n        attributes {\n            attribute(Bundling.BUNDLING_ATTRIBUTE, objects.named(Bundling, Bundling.SHADOWED))\n        }\n        transitive = false\n    }\n\n    // Create 6 companion runtime (required by lattice-library-all mixins)\n    implementation('com.simibubi.create:create-1.21.1:6.0.11-346') { transitive = false }\n    implementation('net.createmod.ponder:ponder-neoforge:1.0.92+mc1.21.1')\n    compileOnly('dev.engine-room.flywheel:flywheel-neoforge-api-1.21.1:1.0.7')\n    runtimeOnly('dev.engine-room.flywheel:flywheel-neoforge-1.21.1:1.0.7')\n    implementation('com.tterrag.registrate:Registrate:MC1.21-1.3.0+67')${extraDeps.join("\n")}\n}`;

    const className =
      modId
        .split("_")
        .filter(Boolean)
        .map((s) => s[0].toUpperCase() + s.slice(1))
        .join("") + "Mod";

    const imports = [
      `import cn.kycraft.lattice.LatticeRegistry;`,
      `import cn.kycraft.lattice.registration.Registry;`,
      `import cn.kycraft.lattice.registration.minecraft.block.BlockReg;`,
      `import cn.kycraft.lattice.registration.minecraft.item.ItemReg;`
    ];
    if (usesDi) {
      imports.push(`import io.micronaut.context.ApplicationContext;`, `import cn.kycraft.lattice.inject.ModApplicationContext;`);
    }
    if (usesWorldLights) {
      imports.push(`import cn.kycraft.lattice.rendering.effect.builtin.light.WorldLights;`, `import cn.kycraft.lattice.rendering.lighting.LightSource;`);
    }
    if (usesCreate) {
      imports.push(`import cn.kycraft.lattice.create.registration.bogey.BogeySizeReg;`);
    }
    imports.push(
      `import net.minecraft.world.item.Item;`,
      `import net.minecraft.world.level.block.Block;`,
      `import net.neoforged.api.distmarker.Dist;`,
      `import net.neoforged.bus.api.IEventBus;`,
      `import net.neoforged.fml.ModContainer;`,
      `import net.neoforged.fml.common.Mod;`,
      `import net.neoforged.fml.loading.FMLEnvironment;`
    );

    const fields = [
      `    public static final String MODID = "${modId}";`,
      `    public static final Registry REGISTRY = LatticeRegistry.getRegistryOf(MODID);`
    ];
    if (usesDi) {
      fields.push(`    public static final ApplicationContext CONTEXT = ModApplicationContext.create(${className}.class);`);
    }
    fields.push(
      `\n    public static final ItemReg<Item> SAMPLE_ITEM = ItemReg.of("sample_item", Item::new)\n            .stacksTo(64)\n            .setParent(REGISTRY);`,
      `\n    public static final BlockReg<Block> SAMPLE_BLOCK = BlockReg.of("sample_block", Block::new)\n            .strength(2.0f, 3.0f)\n            .withDefaultBlockItem("sample_block")\n            .setParent(REGISTRY);`
    );
    if (usesCreate) {
      fields.push(`\n    public static final BogeySizeReg CUSTOM_BOGEY_SIZE = new BogeySizeReg("custom_bogey", 0.5f)\n            .setParent(REGISTRY);`);
    }

    const ctorLines = usesDi
      ? `        ModApplicationContext.init(CONTEXT, modEventBus, modContainer);\n        REGISTRY.register(modEventBus);\n        if (FMLEnvironment.dist == Dist.CLIENT) {\n            REGISTRY.registerClient(modEventBus);\n        }`
      : `        REGISTRY.register(modEventBus);\n        if (FMLEnvironment.dist == Dist.CLIENT) {\n            REGISTRY.registerClient(modEventBus);\n        }`;

    const hints = [];
    if (usesDataDriven) hints.push(`    // Data-Driven v2 manifest: data/${modId}/lattice/data_driven/content.json`);
    if (usesWorldLights) {
      hints.push(
        `    // Client WorldLight example: WorldLights.spawn(level, LightSource.point(0, 65, 0).temperature(2700).intensity(30).range(14).build());`
      );
    }

    const javaText = `package ${groupId};\n\n${imports.join("\n")}\n\n@Mod(${className}.MODID)\npublic class ${className} {\n${fields.join(
      "\n"
    )}\n\n    public ${className}(IEventBus modEventBus, ModContainer modContainer) {\n${ctorLines}\n    }\n${
      hints.length ? "\n" + hints.join("\n") + "\n" : ""
    }}`;

    return [
      { id: "settings", label: "settings.gradle", lang: "groovy", filename: "settings.gradle", code: settingsText },
      { id: "build", label: "build.gradle", lang: "groovy", filename: "build.gradle", code: buildText },
      { id: "java", label: "ExampleMod.java", lang: "java", filename: `${className}.java`, code: javaText }
    ];
  }, [rawModId, rawGroupId, buildMode, features]);

  const capabilityOptions = [
    { id: "inject", name: "Micronaut 4.9.10", desc: isZh ? "自动把依赖传给组件。" : "Pass dependencies to components automatically." },
    { id: "world-lights", name: isZh ? "场景光源" : "Scene lighting", desc: isZh ? "添加点光源、面光源或体积光。" : "Add point, area, or volumetric lights." },
    { id: "shader-graal", name: "GraalJS 24.1.2", desc: isZh ? "用 JavaScript 写着色器。" : "Write shaders in JavaScript." },
    { id: "data-driven", name: "Data-Driven v2", desc: isZh ? "用 JSON 配置模组内容。" : "Define mod content in JSON." },
    { id: "create", name: "Create 6", desc: isZh ? "注册轨道和转向架。" : "Register tracks and bogeys." },
    { id: "javet", name: "Javet V8", desc: isZh ? "通过 lattice_javet 运行 JavaScript。" : "Run JavaScript with lattice_javet." }
  ];

  return (
    <div className="starter-layout">
      <form className="starter-controls" onSubmit={(e) => e.preventDefault()}>
        <div>
          <div className="starter-group-title">{isZh ? "模组信息" : "Mod details"}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))", gap: "0.75rem" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.84rem", fontWeight: 600 }}>
              <span>Mod ID</span>
              <input
                type="text"
                value={rawModId}
                onChange={(e) => setRawModId(e.target.value)}
                className="inline-input"
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.84rem", fontWeight: 600 }}>
              <span>Group ID</span>
              <input
                type="text"
                value={rawGroupId}
                onChange={(e) => setRawGroupId(e.target.value)}
                className="inline-input"
              />
            </label>
          </div>
        </div>

        <div>
          <div className="starter-group-title">{isZh ? "怎么接入 Lattice" : "How to add Lattice"}</div>
          <div className="starter-radio-row">
            <label className="starter-chip-label">
              <input
                type="radio"
                name="buildMode"
                value="composite"
                checked={buildMode === "composite"}
                onChange={() => setBuildMode("composite")}
              />
              <span>{isZh ? "使用源码（includeBuild）" : "Build from source (includeBuild)"}</span>
            </label>
            <label className="starter-chip-label">
              <input
                type="radio"
                name="buildMode"
                value="local"
                checked={buildMode === "local"}
                onChange={() => setBuildMode("local")}
              />
              <span>{isZh ? "使用本地 Maven 包" : "Use a local Maven package"}</span>
            </label>
          </div>
        </div>

        <div>
          <div className="starter-group-title">{isZh ? "选你要用的功能" : "Choose features"}</div>
          <div className="starter-feature-grid">
            {capabilityOptions.map((opt) => (
              <label key={opt.id} className="starter-feature-item">
                <input
                  type="checkbox"
                  checked={features.has(opt.id)}
                  onChange={() => toggleFeature(opt.id)}
                />
                <span>
                  <span className="starter-feature-name">{opt.name}</span>
                  <span className="starter-feature-desc">{opt.desc}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <p className="muted" style={{ fontSize: "0.82rem" }}>
          {isZh
            ? `已选 ${features.size} 项功能。需要 Java 21、Minecraft 1.21.1 和 NeoForge 21.1.268。`
            : `${features.size} features selected. Requires Java 21, Minecraft 1.21.1, and NeoForge 21.1.268.`}
        </p>
      </form>

      <CodeTabs items={tabItems} ariaLabel={isZh ? "生成的配置文件" : "Generated configuration files"} isZh={isZh} />
    </div>
  );
}
