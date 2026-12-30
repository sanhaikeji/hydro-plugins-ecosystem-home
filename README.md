# hydrooj-plugin-ecosystem-home

HydroOJ 插件：站点「生态共建」宣传页（`/ecosystem`）与共建勋章（`/ecosystem/badge`）。

## 功能

- 粒子动画首页与共建勋章 3×3 网格（题解 / 题库 / 插件三类，各三级）。
- 题解、题库类在访问勋章页时**实时统计并授勋**；系统管理员可 POST `/ecosystem/badge/scan` 全站扫描。

## 优质题解判定（与 Hydro 赞踩一致）

单篇题解在 `document.status` 中 **`vote === 1` 的记录数 ≥ 5**（至少 5 个好评），不是题解文档上的净 `vote` 字段。

## 授勋规则

同一类型只保留**当前最高等级**一枚：升级时收回低阶，降级或归零时收回全部该类型生态勋章。

## 安装

将目录加入 Hydro `addon` 后重启。依赖同站的 `badge` 插件（读写 `badge` / `user.badge` 集合）。

## 许可

AGPL-3.0