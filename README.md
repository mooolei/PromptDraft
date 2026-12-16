<p align="center">
  <img src="assets/folio.png" width="72" height="72" alt="">
</p>

<h1 align="center">Folio 5 · 页间</h1>

<p align="center">
  在 Windows 上写提示词、收藏 Markdown 回答，下一次用到时按 <kbd>Ctrl</kbd> + <kbd>K</kbd> 找回来。
</p>

<p align="center">
  <a href="#开始使用">开始使用</a>　·　<a href="#写作与收藏">写作与收藏</a>　·　<a href="#数据与迁移">数据与迁移</a>　·　<a href="CLASSIC.md">PromptDraft 经典版</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="folio/screenshot-dark.png">
  <img src="folio/screenshot.png" alt="Folio 草稿箱，左侧按时间浏览提示词，右侧按置顶和分类查找条目" width="100%">
</picture>

Folio 是 PromptDraft 的新版。你可以把一段常用提示词留作底稿，每次新建副本再改。遇到值得保留的回答，粘贴到「AI 收藏」，原文和排版都能留下。写作、搜索和预览在本机完成，无需账号或 API Key。应用不会把草稿发给 AI。

## 开始使用

| 版本 | 获取方式 | 启动程序 |
| --- | --- | --- |
| **Folio 5 · 页间** | [下载源码 ZIP](https://github.com/mooolei/PromptDraft/archive/refs/heads/main.zip)，按下方步骤构建 | `Folio5.exe` |
| **PromptDraft 1.3.0 经典版** | [下载 Windows 便携包](https://github.com/mooolei/PromptDraft/releases/download/v1.3.0/PromptDraft-v1.3.0-windows.zip) · [校验值与版本说明](https://github.com/mooolei/PromptDraft/releases/tag/v1.3.0) | 解压后打开 `PromptDraft.exe` |

**运行 Folio 5** 需要 Windows 10 / 11 x64、.NET Framework 4.8 和 WebView2 运行时。解压源码，在包含 `folio` 和 `scripts` 的目录打开 PowerShell，运行以下两条命令。

```powershell
.\folio\build.ps1
.\.build\folio\Folio5.exe
```

首次构建会从 NuGet 下载并校验依赖，无需安装 Visual Studio。之后直接打开 `.build\folio\Folio5.exe` 即可。移动应用时请保留整个 `.build\folio\` 文件夹。

## 写作与收藏

**准备一场旧书店访谈**　在草稿箱的「随手写」里输入下面这段话，按 <kbd>Ctrl</kbd> + <kbd>Enter</kbd> 保存。标题可以留空，列表会根据正文生成标题和摘要。

> 把提纲改成六个开放式问题。从店主印象最深的一位客人问起，每个问题配一句追问。

**换一种问法**　打开草稿，按 <kbd>Ctrl</kbd> + <kbd>D</kbd> 创建副本。两份草稿可以在右栏来回切换，目录顺序和滚动位置保持不变。写好后点「复制全文」，粘贴到常用的对话工具里。

**整理现场笔记**　将 Markdown 粘贴到「AI 收藏」，切到「对照」就能边改原文边看排版。用「复制排版」把笔记贴进发给搭档的邮件，或用「复制原文」带到其他 Markdown 编辑器。

![书店采访录音指南。左侧是 Markdown 源文，右侧实时显示标题、列表和引用。示例内容为虚构。](folio/markdown.png)

<details>
<summary><strong>常用快捷键</strong></summary>

| 操作 | 快捷键 |
| --- | --- |
| 搜索标题、正文、分类或来源，包含已归档内容 | `Ctrl + K` 或 `Ctrl + F` |
| 新建草稿或收藏 | `Ctrl + N` |
| 在编辑页创建副本 | `Ctrl + D` |
| 在首页保存快速输入，在草稿编辑页复制并新建 | `Ctrl + Enter` |
| 复制草稿全文或收藏排版 | `Ctrl + Shift + C` |
| 立即保存 | `Ctrl + S` |
| 切换置顶小窗 / 专注写作 | `F8` / `F9` |
| 退出当前模式或返回上一级 | `Esc` |

</details>

## 数据与迁移

草稿和收藏以**明文**保存在程序旁的 `data/drafts.json`。关闭应用后，复制整个 `data/` 文件夹即可备份。`drafts.json.bak` 只保留上一次保存前的内容。分享程序时请排除 `data/` 和 `runtime-5/`。

<details>
<summary><strong>从 PromptDraft 1.3.0 复制到全新的 Folio 5</strong></summary>

1. 关闭两版程序，分别备份数据。经典版默认使用程序旁的 `data/`，如果指定过 `--data-dir`，请使用该目录。
2. 确认 `Folio5.exe` 旁的 `data/` 文件夹为空，若目录不存在就新建一个。**请勿覆盖已有数据**，两版没有自动合并功能。
3. 将经典版的 `drafts.json` 复制到新文件夹，保留原件。打开 Folio 5，核对草稿、收藏、分类和置顶。

两版之后分别保存，互不同步。请勿共用同一个数据目录。窗口位置、选中项和折叠状态需要重新设置。

</details>

## 开发与许可

[Folio 构建与测试](folio/README.md) · [经典版使用与构建](CLASSIC.md) · [贡献指南](CONTRIBUTING.md) · [反馈问题](https://github.com/mooolei/PromptDraft/issues)

源码采用 [MIT 许可](LICENSE)。依赖许可见 [第三方声明](THIRD_PARTY_NOTICES.txt) 和 [WebView2 许可](folio/WebView2-LICENSE.txt)。
