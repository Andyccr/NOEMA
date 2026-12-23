# NOEMA

**你像哪位哲学家一样思考？**

NOEMA 是一套哲学立场评测。回答 64 个问题（快速版 36 个，拿不准的地方会再追问最多 8 道），得到九个维度的分数、一个六字母类型代码，以及与你思路最接近的三位哲学家和一位最值得读的对手。中英双语，免费，无需注册，答案只留在浏览器里。

网站：https://andyccr.com/NOEMA/

## 报告包含什么

- 九个维度的连续分数，每个都带 80% 可信区间
- 64 种类型、八个家族；不确定的字母会标浅，并给出另一个可能的代码
- 与 48 位哲学家逐项比对：一致之处、分歧之处、文本依据、匹配稳定度
- 立场之间的张力，例如物理主义与自由意志论同时成立时要回答的问题
- 与 2020 年 PhilPapers 调查中 1785 名专业哲学家的回答对照（完整版）
- 盲选：五段不署名的话里，哪一段最像你
- 由分数直接画成的“思纹”
- 导出：浅色与深色分享卡片、长图报告、可搜索文字的 A4 PDF 报告，都带二维码
- 分享链接和重测对照

## 维度

| 维度 | 左极 | 右极 | 代码 |
| --- | --- | --- | --- |
| 实在 | 物理主义 | 观念论 | M / I |
| 知识 | 经验论 | 理性论 | E / R |
| 道德 | 后果论 | 义务论 | C / D |
| 自由 | 决定论 | 自由意志论 | D / L |
| 意义 | 发现 | 创造 | F / C |
| 共处 | 个人优先 | 共同体优先 | I / C |
| 超越 | 此世 | 超越 | 只用于匹配 |
| 处世 | 安顿 | 改造 | 只用于匹配 |
| 确信 | 存疑 | 确证 | 只用于匹配 |

代码与 64 种类型沿用 [PhilosophicalCharacter](https://github.com/Andyccr/PhilosophicalCharacter)。相容论与德性伦理不是任何一条线的中点，因此单独记录。

## 方法

1. 用成对的对立题校正习惯性同意和用词轻重。
2. 用带先验的贝叶斯模型估计九个维度的位置和误差。
3. 对最拿不准的维度自动追问。
4. 用加权余弦相似度与距离匹配哲学家，扣除“和谁都像”的效应，再按误差重新计算 400 次得到稳定度。

完整说明见网站的“方法”页。模型常数和哲学家编码是编辑判断，`src/data/simulation.json` 来自虚拟作答者。

## 开发

需要 Node 22 以上。

```bash
npm install
npm run dev
```

| 命令 | 作用 |
| --- | --- |
| `npm test` | 题库、计分、匹配、分享代码的测试 |
| `npm run check` | 类型检查 |
| `npm run build` | 构建到 `dist/` |
| `npm run simulate` | 重算哲学家基线和模拟检验。改了题目、编码或模型常数后都要运行 |
| `npm run fonts` | 修改文案后重建网页和导出用的字体子集（需要 fonttools 与 brotli） |

| 位置 | 内容 |
| --- | --- |
| `src/data/items.ts`、`scenarios.ts` | 题目与调查数据 |
| `src/data/philosophers-*.ts` | 哲学家编码与依据 |
| `src/data/voices.ts` | 盲选用的不署名段落 |
| `src/lib/score.ts`、`flow.ts`、`match.ts` | 计分、出题顺序与追问、匹配 |
| `src/lib/export/` | 图片与 PDF。两者共用一套版式 |
| `src/lib/print.ts` | 思纹的画法 |

## 部署

推送到 `main` 后，`.github/workflows/deploy.yml` 会测试、构建并发布到 GitHub Pages。第一次使用前，在仓库的 Settings → Pages 里把 Source 设为 **GitHub Actions**。换域名时用环境变量 `SITE` 和 `BASE_PATH` 覆盖默认地址。

## 字体

Noto Serif SC、Noto Sans SC、Bodoni Moda、Hanken Grotesk 按 SIL Open Font License 自托管，许可证在 `public/fonts/`。

© 2026 Andyccr
