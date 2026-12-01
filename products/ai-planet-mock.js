/**
 * AI 星球页 Mock：工具目录 + 简单关键词匹配。
 * 接入 Agent 后可用同名 API 替换本文件的加载，或改 window.AI_PLANET_MOCK.search。
 */
(function (root) {
    var CATALOG = [
        {
            name: "Gamma",
            url: "https://gamma.app",
            desc: "用一句话生成整套幻灯片与网页排版，适合快速出 PPT 风格演示。",
            tags: ["演示", "幻灯片"],
            matchPhrases: ["ppt", "pptx", "幻灯", "演示", "deck", "slides", "汇报", "路演"]
        },
        {
            name: "Beautiful.ai",
            url: "https://www.beautiful.ai",
            desc: "模板驱动的智能演示工具，自动对齐版式，偏商务风。",
            tags: ["演示", "设计"],
            matchPhrases: ["ppt", "幻灯", "演示", "模板", "商务"]
        },
        {
            name: "ChatGPT",
            url: "https://chat.openai.com",
            desc: "通用对话模型，可写大纲、讲稿，也能配合插件处理文档。",
            tags: ["对话", "写作"],
            matchPhrases: ["聊天", "gpt", "写作", "文案", "大纲", "通用", "问答"]
        },
        {
            name: "Claude",
            url: "https://claude.ai",
            desc: "长上下文与结构化输出强，适合长文档、方案与代码解释。",
            tags: ["对话", "写作"],
            matchPhrases: ["长文", "文档", "方案", "claude", "分析"]
        },
        {
            name: "Cursor",
            url: "https://cursor.com",
            desc: "内置 AI 的代码编辑器，补全、重构与多文件编辑一体。",
            tags: ["编程", "IDE"],
            matchPhrases: ["代码", "编程", "开发", "vscode", "cursor", "ide", "github"]
        },
        {
            name: "GitHub Copilot",
            url: "https://github.com/features/copilot",
            desc: "在编辑器里随写随补代码，支持多种语言与注释生成实现。",
            tags: ["编程"],
            matchPhrases: ["代码", "编程", "copilot", "github", "补全"]
        },
        {
            name: "Midjourney",
            url: "https://www.midjourney.com",
            desc: "高质量文生图，适合概念稿、插画与视觉探索。",
            tags: ["图像"],
            matchPhrases: ["画图", "插画", "生图", "mj", "midjourney", "海报", "视觉"]
        },
        {
            name: "Runway",
            url: "https://runwayml.com",
            desc: "视频生成与剪辑类 AI，文生视频、抠像与镜头语言工具多。",
            tags: ["视频"],
            matchPhrases: ["视频", "剪辑", "短片", "动效", "runway", "宣传片"]
        },
        {
            name: "Notion AI",
            url: "https://www.notion.so/product/ai",
            desc: "在笔记与数据库里直接续写、总结、列任务。",
            tags: ["笔记", "协作"],
            matchPhrases: ["笔记", "notion", "总结", "会议纪要", "wiki"]
        },
        {
            name: "Perplexity",
            url: "https://www.perplexity.ai",
            desc: "带引用来源的检索式问答，适合调研与事实核对。",
            tags: ["搜索", "研究"],
            matchPhrases: ["搜索", "调研", "论文", "引用", "perplexity", "资料"]
        },
        {
            name: "Figma + AI",
            url: "https://www.figma.com",
            desc: "界面设计协作，社区插件与内置能力可加速出稿。",
            tags: ["设计", "UI"],
            matchPhrases: ["figma", "界面", "ui", "ux", "原型", "设计稿"]
        },
        {
            name: "Kimi",
            url: "https://kimi.moonshot.cn",
            desc: "超长上下文，适合扔整本书、长 PDF 再问问题。",
            tags: ["文档", "对话"],
            matchPhrases: ["长文", "pdf", "论文", "kimi", "材料", "阅读"]
        }
    ];

    function norm(s) {
        return String(s == null ? "" : s).toLowerCase().replace(/\s+/g, " ").trim();
    }

    function scoreTool(tool, qRaw) {
        var q = norm(qRaw);
        if (!q) return 0;
        var score = 0;
        var nameLower = norm(tool.name);

        if (q.indexOf(nameLower) >= 0) score += 8;

        (tool.matchPhrases || []).forEach(function (p) {
            var pl = norm(p);
            if (!pl) return;
            if (q.indexOf(pl) >= 0) score += 6;
        });

        (tool.tags || []).forEach(function (t) {
            var tl = norm(t);
            if (tl && q.indexOf(tl) >= 0) score += 3;
        });

        var desc = norm(tool.desc);
        if (desc) {
            var parts = desc.split(/[，。、\s]+/).filter(function (w) {
                return w.length >= 2;
            });
            parts.forEach(function (w) {
                if (q.indexOf(w) >= 0) score += 1;
            });
        }

        return score;
    }

    function mockSearch(query) {
        var q = String(query || "").trim();
        if (!q) return [];

        var ranked = CATALOG.map(function (t) {
            return { tool: t, score: scoreTool(t, q) };
        })
            .filter(function (x) {
                return x.score > 0;
            })
            .sort(function (a, b) {
                if (b.score !== a.score) return b.score - a.score;
                return norm(a.tool.name).localeCompare(norm(b.tool.name));
            })
            .map(function (x) {
                return x.tool;
            });

        return ranked;
    }

    root.AI_PLANET_MOCK = {
        catalog: CATALOG,
        search: mockSearch
    };
})(typeof window !== "undefined" ? window : this);
