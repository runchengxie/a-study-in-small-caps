# 小微盘研究

[English](README.md) · [打开研究网站](https://runchengxie.github.io/a-study-in-small-caps/)

小股票为什么有时涨得很快，下跌时又可能很难卖出？这个项目研究不同市场的小微盘投资，从能够核实的证据开始。

你可以阅读专题调查，操作图表，也可以对照论文看结论适用于什么条件。网站还保留早期研究和结论修改记录。初次访问可以先看首页概览，或者阅读 2024 年小微盘回撤调查。

研究仍在继续，每章都会说明样本和局限。图表里的历史收益不保证投资者当时能按那些价格成交。

## 在自己的电脑上打开

安装 Node.js 24 或更新版本，然后在项目文件夹里执行以下命令。

```sh
npm ci
npm run dev
```

打开终端显示的本地地址即可。按 `Ctrl+C` 停止服务。本地运行网站不需要 Databricks 账户或数据供应商密钥。

## 想修改内容

[开发与配置说明](docs/development.zh-CN.md)介绍检查命令、配置文件和发布方式。[写作指南](docs/architecture.md)说明章节与图表放在哪里。[来源记录](docs/source-provenance.md#来源说明)和[发布规则](docs/publication.md)说明哪些材料可以公开，后两份技术文档以英文为主。

[保存研究图文或编排下一期](docs/figure-editions.zh-CN.md)
