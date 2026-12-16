# Security and data handling

Folio 5 and PromptDraft Classic run locally. Drafts, saved answers and view preferences are stored as unencrypted JSON beside the executable. Clipboard contents may be visible to other local applications.

The Markdown preview disables raw HTML, does not load remote images, and blocks link navigation. Folio 5 uses WebView2 for its interface and preview. PromptDraft Classic uses Windows MSHTML.

Please do not attach real prompts, account credentials or personal data to a public issue. For vulnerabilities involving data exposure, use the repository's private vulnerability reporting feature if enabled, or contact a maintainer privately before publishing details.

Windows releases are unsigned. Build scripts verify dependency hashes. Each published installer or portable ZIP has a separate SHA-256 checksum file.
