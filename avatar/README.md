# 秦伟的数字分身

[在线体验](https://qin1206.github.io/qinwei-ai-hr-portfolio/avatar/) · [下载源码包](https://github.com/qin1206/qinwei-ai-hr-portfolio/raw/refs/heads/main/downloads/qinwei-avatar-source.zip)

GitHub Pages 上的对话在浏览器里检索公开资料，支持口语问法、同义表达、同一条消息包含多个问题，以及围绕上一条回答继续追问。答案直接显示，附资料依据和可体验作品。公开版不上传访客输入，刷新页面后本次对话清空。

首页采用「纸上建筑」布局。页首可打开公开简历，简历页支持打印或保存为 PDF。发送问题后，聊天区会定位到最新回复。

## 本地使用

打开 `web/index.html` 即可体验。使用 Python 3.11 或更高版本时，也可在 Windows 双击“启动本地服务.cmd”。后台地址是 http://127.0.0.1:8001/admin，账号为 qinwei，密码在启动时设置。

## 编辑与验证

公开回答在 `knowledge/cards.json`。口语同义词在 `knowledge/aliases.json`，机器可读资料与模型底稿 `knowledge/public.md` 一起维护。编辑完成后运行 `python layout/sync_layout.py` 更新预览与仓库内的公开页面。运行 `node evals/check.js` 检查问法、上下文、资料链接及隐私边界。

## 可选模型服务

自托管服务可配置 `AVATAR_LLM_ENABLED`、`LLM_API_BASE`、`LLM_GENERATOR_MODEL` 和服务端密钥 `LLM_API_KEY`。模型用于补充本地资料匹配不到的提问。网页对模型请求设有响应时限，超时或中断时回到本地资料检索。Cloudflare 模板需要另行配置 D1 和站点来源。GitHub Pages 可以独立使用，页面中无需填写密钥。
