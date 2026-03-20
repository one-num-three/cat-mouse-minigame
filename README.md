# 猫鼠游戏 - 微信小游戏版

线下实景追逐游戏的微信小游戏版本。

## 开发

### 前置要求

- 微信开发者工具
- Node.js 16+

### 本地运行

1. 用微信开发者工具打开此目录
2. 选择「小游戏」项目类型
3. 点击「编译」预览

### 项目结构

```
cat-mouse-minigame/
├── game.js          # 入口文件
├── game.json        # 游戏配置
├── project.config.json  # 项目配置
├── js/
│   ├── main.js      # 主逻辑
│   ├── game.js      # 游戏状态
│   ├── api.js       # API 调用
│   ├── renderer.js  # 渲染模块
│   └── libs/
│       └── weapp-adapter.js  # 适配器
├── images/          # 图片资源
└── audio/           # 音频资源
```

## 部署

使用微信云托管部署后端服务。

### 云托管配置

- 云环境 ID: `prod-2g2i6z425323d612`
- 服务名称: `mousecat`

## 功能

- 创建/加入房间
- 实时位置同步
- 猫抓老鼠玩法
- 倒计时结束判定

## 与小程序版的区别

| 特性 | 小程序 | 小游戏 |
|------|--------|--------|
| 入口文件 | app.js | game.js |
| 渲染方式 | wxml + wxss | Canvas |
| 性能 | 一般 | 更好 |
| 适合场景 | 工具类应用 | 游戏类应用 |

## 后端仓库

- GitHub: https://github.com/one-num-three/cat-mouse-server