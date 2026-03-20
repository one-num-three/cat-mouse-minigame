/**
 * 游戏状态管理
 */

// 游戏状态
const GameState = {
  MENU: 'menu',
  WAITING: 'waiting',
  PLAYING: 'playing',
  ENDED: 'ended'
};

// 玩家角色
const PlayerRole = {
  CAT: 'cat',
  MOUSE: 'mouse'
};

class Game {
  constructor() {
    this.state = GameState.MENU;
    this.roomId = null;
    this.playerId = null;
    this.playerRole = null;
    this.players = [];
    this.latitude = null;
    this.longitude = null;
    this.countdown = 0;
    this.isCaught = false;
  }

  /**
   * 初始化
   */
  async init() {
    // 获取位置
    await this.getLocation();
    
    // 从本地存储恢复
    this.loadFromStorage();
  }

  /**
   * 获取位置
   */
  async getLocation() {
    return new Promise((resolve, reject) => {
      wx.getLocation({
        type: 'gcj02',
        success: (res) => {
          this.latitude = res.latitude;
          this.longitude = res.longitude;
          resolve();
        },
        fail: (err) => {
          console.error('获取位置失败', err);
          reject(err);
        }
      });
    });
  }

  /**
   * 创建房间
   */
  async createRoom(nickname) {
    const res = await require('./api').createRoom(nickname);
    if (res.success) {
      this.roomId = res.roomId;
      this.playerId = res.playerId;
      this.state = GameState.WAITING;
      this.saveToStorage();
    }
    return res;
  }

  /**
   * 加入房间
   */
  async joinRoom(roomId, nickname) {
    const res = await require('./api').joinRoom(roomId, nickname);
    if (res.success) {
      this.roomId = roomId;
      this.playerId = res.playerId;
      this.state = GameState.WAITING;
      this.saveToStorage();
    }
    return res;
  }

  /**
   * 开始游戏
   */
  async startGame() {
    const res = await require('./api').startGame(this.roomId);
    if (res.success) {
      this.playerRole = res.role;
      this.state = GameState.PLAYING;
    }
    return res;
  }

  /**
   * 更新位置
   */
  async updatePosition() {
    if (!this.playerId || !this.latitude) return;
    
    await require('./api').updatePosition(
      this.roomId,
      this.playerId,
      this.latitude,
      this.longitude
    );
  }

  /**
   * 轮询游戏状态
   */
  async pollStatus() {
    if (this.state !== GameState.PLAYING) return;
    
    const res = await require('./api').getGameStatus(this.roomId);
    if (res.success) {
      this.players = res.players;
      this.countdown = res.countdown;
      
      // 检查游戏是否结束
      if (res.status === 'ended') {
        this.state = GameState.ENDED;
      }
      
      // 检查自己是否被抓
      const me = this.players.find(p => p.id === this.playerId);
      if (me && me.isCaught && !this.isCaught) {
        this.isCaught = true;
        this.onCaught && this.onCaught();
      }
    }
    return res;
  }

  /**
   * 抓捕玩家
   */
  async catchPlayer(caughtId) {
    return await require('./api').catchPlayer(
      this.roomId,
      this.playerId,
      caughtId
    );
  }

  /**
   * 保存到本地存储
   */
  saveToStorage() {
    wx.setStorageSync('cat_mouse_game', {
      roomId: this.roomId,
      playerId: this.playerId
    });
  }

  /**
   * 从本地存储加载
   */
  loadFromStorage() {
    const data = wx.getStorageSync('cat_mouse_game');
    if (data) {
      this.roomId = data.roomId;
      this.playerId = data.playerId;
    }
  }

  /**
   * 重置游戏
   */
  reset() {
    this.state = GameState.MENU;
    this.roomId = null;
    this.playerId = null;
    this.playerRole = null;
    this.players = [];
    this.countdown = 0;
    this.isCaught = false;
    wx.removeStorageSync('cat_mouse_game');
  }
}

module.exports = {
  Game,
  GameState,
  PlayerRole
};