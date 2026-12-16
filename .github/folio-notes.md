**Folio 5 · 页间** 是 PromptDraft 的新版。把常用提示词留成底稿，随时创建副本继续改写。把回答粘贴到 AI 收藏，原文和排版可以并排查看。

## 下载 Windows x64 版

| 文件 | 用法 |
| --- | --- |
| [安装程序 · EXE](https://github.com/mooolei/PromptDraft/releases/download/v5.0.0/Folio-v5.0.0-windows-x64-setup.exe) | 安装到当前用户目录，从开始菜单打开 Folio 5 |
| [便携版 · ZIP](https://github.com/mooolei/PromptDraft/releases/download/v5.0.0/Folio-v5.0.0-windows-x64.zip) | 完整解压到可写文件夹，双击 `Folio5.exe` |

两个版本功能相同，选一个即可。适用于 Windows 10 / 11 x64，需 .NET Framework 4.8 和 [WebView2 运行时](https://developer.microsoft.com/microsoft-edge/webview2/)。程序未签名，下载区附有每个文件的 SHA-256 校验值。

## 新版亮点

- 草稿箱支持列表和卡片两种布局，右栏提供置顶目录和分类。切换草稿时，右栏保持原有顺序和滚动位置。
- 随手写自动暂存。按 `Ctrl+K` 搜索正文、标题、分类和来源，打开再返回时保留搜索结果。
- AI 收藏支持 Markdown 阅读、编辑和对照，可复制原文或带排版的内容。
- 浅色与深色主题，按 `F8` 切换置顶小窗，按 `F9` 进入专注写作。

## 数据与升级

首次启动使用空库，无需登录。数据以明文保存在程序旁的 `data` 文件夹，默认安装位置是 `%LOCALAPPDATA%\Programs\Folio 5`。卸载保留数据。更新或迁移前请先关闭应用，另行备份整个 `data` 文件夹。

从旧版迁移时，请只把备份中的 `drafts.json` 复制到新版本的空数据目录。现有内容不会自动合并。详情见 [数据与迁移](https://github.com/mooolei/PromptDraft#数据与迁移)。[经典版 1.3.0](https://github.com/mooolei/PromptDraft/releases/tag/v1.3.0) 仍可单独下载。
