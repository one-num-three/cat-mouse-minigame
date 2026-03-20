/**
 * 猫鼠游戏 - 主入口
 */

const { Game, GameState, PlayerRole } = require('./game');
const { Renderer } = require('./renderer');
const api = require('./api');

// 获取画布
const canvas = window.canvas;
const ctx = canvas.getContext('2d');

// 游戏实例
const game = new Game();
const renderer = new Renderer(canvas);

// 按钮区域
const buttons = {};

// 输入状态
let inputText = '';
let inputMode = null; // 'nickname' | 'roomId'

/**
 * 主循环
 */
function mainLoop() {
  switch (game.state) {
    case GameState.MENU:
      renderer.renderMenu(buttons);
      break;
    case GameState.WAITING:
      renderer.renderWaiting(game);
      break;
    case GameState.PLAYING:
      renderer.renderPlaying(game);
      break;
    case GameState.ENDED:
      renderer.renderEnded(game);
      break;
  }
  
  requestAnimationFrame(mainLoop);
}

/**
 * 点击处理
 */
function handleTouch(x, y) {
  // 检查按钮点击
  if (game.state === GameState.MENU) {
    if (isInRect(x, y, buttons.create)) {
      showNicknameInput('create');
    } else if (isInRect(x, y, buttons.join)) {
      showNicknameInput('join');
    }
  }
  
  // 游戏中点击玩家
  if (game.state === GameState.PLAYING && game.playerRole === PlayerRole.CAT) {
    game.players.forEach((player, i) => {
      const playerY = 180 + i * 50;
      if (y > playerY - 25 && y < playerY + 25 && player.role === PlayerRole.MOUSE && !player.isCaught) {
        game.catchPlayer(player.id);
      }
    });
  }
}

/**
 * 显示昵称输入
 */
function showNicknameInput(mode) {
  inputMode = mode;
  
  wx.showModal({
    title: mode === 'create' ? '创建房间' : '加入房间',
    editable: true,
    placeholderText: '请输入昵称',
    success: async (res) => {
      if (res.confirm && res.content) {
        if (mode === 'create') {
          await createRoom(res.content);
        } else {
          showRoomIdInput(res.content);
        }
      }
    }
  });
}

/**
 * 显示房间号输入
 */
function showRoomIdInput(nickname) {
  wx.showModal({
    title: '加入房间',
    editable: true,
    placeholderText: '请输入房间号',
    success: async (res) => {
      if (res.confirm && res.content) {
        await joinRoom(res.content, nickname);
      }
    }
  });
}

/**
 * 创建房间
 */
async function createRoom(nickname) {
  wx.showLoading({ title: '创建中...' });
  
  try {
    const res = await game.createRoom(nickname);
    wx.hideLoading();
    
    if (res.success) {
      wx.showToast({ title: '创建成功', icon: 'success' });
      startPolling();
    } else {
      wx.showToast({ title: res.error || '创建失败', icon: 'none' });
    }
  } catch (err) {
    wx.hideLoading();
    wx.showToast({ title: '网络错误', icon: 'none' });
  }
}

/**
 * 加入房间
 */
async function joinRoom(roomId, nickname) {
  wx.showLoading({ title: '加入中...' });
  
  try {
    const res = await game.joinRoom(roomId, nickname);
    wx.hideLoading();
    
    if (res.success) {
      wx.showToast({ title: '加入成功', icon: 'success' });
      startPolling();
    } else {
      wx.showToast({ title: res.error || '加入失败', icon: 'none' });
    }
  } catch (err) {
    wx.hideLoading();
    wx.showToast({ title: '网络错误', icon: 'none' });
  }
}

/**
 * 开始轮询
 */
let pollTimer = null;

function startPolling() {
  if (pollTimer) clearInterval(pollTimer);
  
  pollTimer = setInterval(async () => {
    try {
      if (game.state === GameState.WAITING) {
        const res = await api.getRoomInfo(game.roomId);
        if (res.success) {
          game.players = res.players;
        }
      } else if (game.state === GameState.PLAYING) {
        await game.pollStatus();
      }
    } catch (err) {
      console.error('轮询失败', err);
    }
  }, 2000);
}

/**
 * 判断点击是否在矩形内
 */
function isInRect(x, y, rect) {
  if (!rect) return false;
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/**
 * 初始化
 */
async function init() {
  console.log('🐱 猫鼠游戏启动');
  
  // 初始化游戏
  await game.init();
  
  // 监听触摸
  wx.onTouchStart((e) => {
    const touch = e.touches[0];
    handleTouch(touch.clientX, touch.clientY);
  });
  
  // 游戏被抓回调
  game.onCaught = () => {
    wx.showModal({
      title: '😢 你被抓住了！',
      content: '猫抓住了你...',
      showCancel: false
    });
  };
  
  // 启动主循环
  mainLoop();
}

// 启动
init();