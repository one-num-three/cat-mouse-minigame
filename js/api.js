/**
 * API 模块 - 与服务器通信
 */

// 云托管配置
const CLOUD_ENV = 'prod-2g2i6z425323d612';
const CLOUD_SERVICE = 'mousecat';

// 开发环境使用 HTTP
const DEV_SERVER = 'http://118.178.85.214:4001';

// 当前环境
const ENV = 'dev'; // 'dev' | 'cloud'

/**
 * 发送请求
 */
function request(options) {
  return new Promise((resolve, reject) => {
    if (ENV === 'cloud') {
      // 云托管模式
      wx.cloud.callContainer({
        config: { env: CLOUD_ENV },
        path: options.url,
        header: { 
          'X-WX-SERVICE': CLOUD_SERVICE,
          'Content-Type': 'application/json'
        },
        method: options.method || 'POST',
        data: options.data || {},
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data);
          } else {
            reject(new Error(`HTTP ${res.statusCode}`));
          }
        },
        fail: (err) => {
          reject(err);
        }
      });
    } else {
      // 开发模式 - HTTP
      wx.request({
        url: DEV_SERVER + options.url,
        method: options.method || 'POST',
        data: options.data || {},
        header: { 'Content-Type': 'application/json' },
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data);
          } else {
            reject(new Error(`HTTP ${res.statusCode}`));
          }
        },
        fail: (err) => {
          reject(err);
        }
      });
    }
  });
}

/**
 * 创建房间
 */
function createRoom(nickname) {
  return request({
    url: '/api/room/create',
    data: { nickname }
  });
}

/**
 * 加入房间
 */
function joinRoom(roomId, nickname) {
  return request({
    url: '/api/room/join',
    data: { roomId, nickname }
  });
}

/**
 * 获取房间信息
 */
function getRoomInfo(roomId) {
  return request({
    url: '/api/room/info',
    data: { roomId }
  });
}

/**
 * 开始游戏
 */
function startGame(roomId) {
  return request({
    url: '/api/game/start',
    data: { roomId }
  });
}

/**
 * 更新位置
 */
function updatePosition(gameId, playerId, latitude, longitude) {
  return request({
    url: '/api/game/position',
    data: { gameId, playerId, latitude, longitude }
  });
}

/**
 * 获取游戏状态
 */
function getGameStatus(gameId) {
  return request({
    url: '/api/game/status',
    data: { gameId }
  });
}

/**
 * 猫抓老鼠
 */
function catchPlayer(gameId, catcherId, caughtId) {
  return request({
    url: '/api/game/catch',
    data: { gameId, catcherId, caughtId }
  });
}

module.exports = {
  request,
  createRoom,
  joinRoom,
  getRoomInfo,
  startGame,
  updatePosition,
  getGameStatus,
  catchPlayer
};