# AI 绩效考核与项目跟进工具

| 使用场景 | 推荐项目 | 可以做什么 |
| --- | --- | --- |
| 搭建 HR 绩效工作台 | [FastHRM](https://github.com/predictivelabsai/FastHRM) | 设置公司、团队和个人 OKR，记录目标进展，启动自评与经理评审，查看评分分布并进行校准。平台另有 HR 问答助手。 |
| 起草和校准绩效评语 | [Windmill HR Skills](https://github.com/windmill-dev/hr-skills) | 将工作记录、成果和反馈整理为评审草稿，再用 Review Quality Check 检查模糊措辞，用 Calibration Prep 准备校准会。可在 Codex 等 AI 助手中使用。 |
| 跟进 GitHub 项目进度 | [GitHub Next · Daily Repo Status](https://github.com/githubnext/agentics/blob/main/workflows/repo-status.md) | 汇总议题、拉取请求、发布和代码变化，将进展、目标提醒和下一步行动写入每日状态报告。[配置说明](https://docs.github.com/en/copilot/how-tos/github-agentic-workflows/quickstart) |

三个上游仓库均标注 MIT 许可证。以上功能依据上游文档整理。

## 从项目进展到绩效评审

日常用 Daily Repo Status 跟进项目。评审时由经理核实个人承担的职责，补充协作、辅导和业务结果，再用 HR Skills 整理有具体事例的评语。FastHRM 可承载自评、经理评审及校准流程。这三个项目需要分别配置，项目日报与绩效系统之间的数据交接由团队安排。
