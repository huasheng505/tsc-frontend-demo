# 前端重构设计规范（new_frontier）

> 记录已确认的界面风格与组件约定，后续步骤（第 2–6 步）统一遵循本规范。

## 1. 整体视觉风格

- 沿用 **BOSS 直聘** 视觉体系：
  - 主色：`#00bebd`（Hover/文字高亮 `#00a6a7`，浅底 `#e6f8f8`，描边 `#9ee3e2`）
  - 深色导航底色：`#202329`（顶部/侧边栏左上角带柔光青绿径向渐变）
  - 页面底色：浅薄荷灰竖向渐变（`#dff4f4 → #edf7f7 → #f4f6f8`）
  - 卡片容器：白底、`12px` 圆角、`1px solid #eef0f3`、轻量投影
  - 字体：`"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, sans-serif`

## 2. 三角色导航布局

- **学生端 / 招募者端**：顶部深色横向主导航（[TopNavLayout.vue](src/layouts/TopNavLayout.vue)），保留右上角快捷切换身份与未读消息角标。
- **管理员端**：左侧深色固定侧边栏 + 右侧白色面包屑顶栏（[AdminSidebarLayout.vue](src/layouts/AdminSidebarLayout.vue)）。
- **登录页**：居中单栏白卡（[LoginView.vue](src/views/LoginView.vue)），去掉左侧宣传栏，保留三角色切换与演示账号入口。

## 3. 下拉表单与日期选择器规范（重要约定）

- **禁止使用浏览器原生 `<select>` 与原生 `<input type="datetime-local">` 默认样式**。
- 全项目所有表单下拉框、筛选条件选择器统一复用 [BossSelect.vue](src/components/BossSelect.vue)（单选）与 [BossMultiSelect.vue](src/components/BossMultiSelect.vue)（多选），可选可自定义标签输入统一复用 [BossTagSelect.vue](src/components/BossTagSelect.vue)（技能标签 / 兴趣方向 / 方向标签），日期选择统一复用 [BossDatePicker.vue](src/components/BossDatePicker.vue)：
  - 圆角触发器（表单 `10px` / 紧凑筛选胶囊 `8px`），带 Hover/Focus 青绿描边与柔光阴影；
  - 右侧箭头带展开旋转动画；
  - 白色圆角弹出菜单（`12px–14px` 圆角、轻投影、青绿浅底选中态 + 对勾/勾选框/日历网格）；
  - 截止时间算到日即可，默认当日 `24:00`（后端存储 `YYYY-MM-DD 23:59:59`）；
  - 统一使用捕获阶段 `pointerdown` 监听外部点击及 `Esc` 键自动关闭。

## 4. 数据与接口对齐

- 纯前端重构阶段通过 [appStore.js](src/stores/appStore.js) 提供本地闭环交互；
- Mock 字段名（如 `gpa_req`、`cet_req`、`grade_req`、`preference_order`、`admission_status`、`recruiter_kind` 等）与枚举常量与原 [api.js](../backend/src/main/resources/static/js/api.js) 及后端 `/api/v1` 契约保持 1:1 一致，方便后续无痛联调。
