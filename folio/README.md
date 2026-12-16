# Folio 5 · 页间

面向 Windows x64 的本地草稿箱。顶部切换草稿、AI 收藏、置顶和最近复制，右栏能直接打开常用内容。编辑时，右栏保留条目的顺序和滚动位置，正文上方显示当前标题。

[下载 Folio 5.0.0](https://github.com/mooolei/PromptDraft/releases/tag/v5.0.0)，选择 Windows x64 安装程序或便携 ZIP。安装后从开始菜单打开 Folio 5，使用便携版时请完整解压后双击 `Folio5.exe`。[查看界面预览和经典版迁移方法](https://github.com/mooolei/PromptDraft#readme)。

## 从源码运行

在 Windows 10 或 11 上使用 .NET Framework 4.8、WebView2 运行时和 PowerShell。以下命令从仓库根目录执行。

```powershell
.\folio\build.ps1
.\.build\folio\Folio5.exe
```

首次构建会从 NuGet 获取依赖。Markdig 和配套库使用仓库的 [依赖清单](https://github.com/mooolei/PromptDraft/blob/main/dependencies.lock.json)。构建脚本校验 WebView2 SDK 1.0.2903.40 的 SHA-256，提取 WinForms 和 x64 加载器。缓存准备好后可以运行 `.\folio\build.ps1 -Offline`。

程序启动时读取同目录中的 HTML、CSS、JavaScript 和 DLL。移动程序请保留完整的输出目录，并放在可写位置。经典版 PromptDraft 的构建和数据目录独立。

## 使用

- 在首页快速输入框内写好内容，按 `Ctrl+Enter` 保存，或展开写作。留空标题时，列表会根据正文生成摘要，保留原文。
- 按 `Ctrl+K` 搜索标题、正文、分类和来源。搜索会包含已归档内容，跳过回收站。
- 在 AI 收藏里粘贴 Markdown，可切换阅读、编辑与对照模式。按 `Ctrl+Shift+C` 复制排版，草稿中使用该快捷键复制全文。
- 写作时按 `F8` 切换置顶小窗，`F9` 切换专注模式，`Esc` 返回。

## 数据与备份

首次启动默认使用空库。安装版默认保存在 `%LOCALAPPDATA%\Programs\Folio 5\data`，卸载后仍保留数据。草稿、收藏和偏好保存在程序旁边的 `data/drafts.json`，采用明文存储。`drafts.json.bak` 保存前一次写入的内容，`window.json` 记录窗口位置，`runtime-5/` 用作 WebView2 缓存。备份前请关闭程序并复制整个 `data/`。提交代码或分享构建产物时请排除个人数据和运行缓存。

## 回归测试

摘要测试只需 Node.js 22 或更新版本。界面测试使用 Playwright 和本机 Microsoft Edge，通过内存模拟 WebView2 通信，仅加载 [虚构数据](https://github.com/mooolei/PromptDraft/blob/main/folio/tests/fixtures.cjs)。

```powershell
node --test folio/tests/excerpts.test.cjs
npm install --prefix ./folio --no-save --package-lock=false playwright@1.62.1
node folio/tests/webui.cjs
node folio/tests/navigation.cjs
```

导航测试从首页及编辑目录分别打开各条内容，核对记录 ID、选中项、标题与正文。界面测试也检查连续点击时的滚动位置、搜索返回、归档恢复、窗口布局和快捷键。

## 许可

源码沿用仓库的 [MIT 许可](https://github.com/mooolei/PromptDraft/blob/main/LICENSE)。依赖说明见 [第三方声明](https://github.com/mooolei/PromptDraft/blob/main/THIRD_PARTY_NOTICES.txt)、[WebView2 许可](WebView2-LICENSE.txt) 和 [WebView2 声明](WebView2-NOTICE.txt)。
