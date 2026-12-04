# 秦伟的数字分身
[在线体验](https://qin1206.github.io/qinwei-ai-hr-portfolio/avatar/trade/) · [下载完整源码包](https://github.com/qin1206/qinwei-ai-hr-portfolio/raw/refs/heads/main/downloads/qinwei-avatar-source.zip)

公开页面使用内置问答，无需账号或 API Key。可点击职业经历、两类作品、四个推荐问题，也可以输入问题、展开资料来源、继续追问。页面适配手机和桌面。静态版的对话仅存在当前页面中。

## 本地使用
解压后打开 web/index.html 即可预览。使用 Python 3.11 或更高版本时，也可在 Windows 双击“启动本地服务.cmd”启动后台。后台访问 http://127.0.0.1:8001/admin，账号 qinwei，密码在启动时设置。

## 文件
web/ 包含访客与后台页面。knowledge/ 包含公开知识与回答规则。layout/ 包含首页结构和同步脚本。evals/ 包含问答测试。backend/ 是本地服务。cloudflare/ 是可选部署模板，部署前需配置自己的 D1、来源地址和服务端密钥。
配置模型时设置 AVATAR_LLM_ENABLED=true、LLM_API_BASE、LLM_GENERATOR_MODEL 和 LLM_API_KEY。密钥仅由服务端读取。
调整首页后运行 python layout/sync_layout.py。发布时将 web/index.html 复制到仓库 docs/avatar/index.html 和 docs/avatar/trade/index.html。运行 node evals/check.js 验证内置问题路由。
