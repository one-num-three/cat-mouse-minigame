/**
 * 渲染模块 - Canvas 绘制
 */

const { GameState, PlayerRole } = require('./game');

class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    
    // 颜色配置
    this.colors = {
      bg: '#1a1a2e',
      primary: '#16213e',
      accent: '#e94560',
      text: '#ffffff',
      cat: '#ff6b6b',
      mouse: '#4ecdc4',
      button: '#0f3460'
    };
  }

  /**
   * 清空画布
   */
  clear() {
    this.ctx.fillStyle = this.colors.bg;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  /**
   * 绘制文字
   */
  drawText(text, x, y, options = {}) {
    const {
      size = 24,
      color = this.colors.text,
      align = 'center',
      bold = false
    } = options;
    
    this.ctx.font = `${bold ? 'bold ' : ''}${size}px Arial`;
    this.ctx.fillStyle = color;
    this.ctx.textAlign = align;
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(text, x, y);
  }

  /**
   * 绘制按钮
   */
  drawButton(text, x, y, width, height, options = {}) {
    const { color = this.colors.button, textColor = this.colors.text } = options;
    
    // 按钮背景
    this.ctx.fillStyle = color;
    this.roundRect(x - width/2, y - height/2, width, height, 10);
    
    // 按钮文字
    this.drawText(text, x, y, { size: 28, color: textColor });
    
    // 返回点击区域
    return {
      x: x - width/2,
      y: y - height/2,
      width,
      height
    };
  }

  /**
   * 绘制圆角矩形
   */
  roundRect(x, y, width, height, radius) {
    this.ctx.beginPath();
    this.ctx.moveTo(x + radius, y);
    this.ctx.lineTo(x + width - radius, y);
    this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    this.ctx.lineTo(x + width, y + height - radius);
    this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    this.ctx.lineTo(x + radius, y + height);
    this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    this.ctx.lineTo(x, y + radius);
    this.ctx.quadraticCurveTo(x, y, x + radius, y);
    this.ctx.closePath();
    this.ctx.fill();
  }

  /**
   * 绘制菜单界面
   */
  renderMenu(buttons) {
    this.clear();
    
    // 标题
    this.drawText('🐱 猫鼠游戏 🐭', this.width/2, 100, { size: 48, bold: true });
    this.drawText('你追我赶，谁是赢家？', this.width/2, 160, { size: 20, color: '#888' });
    
    // 按钮
    const btnY = 300;
    buttons.create = this.drawButton('创建房间', this.width/2, btnY, 200, 60);
    buttons.join = this.drawButton('加入房间', this.width/2, btnY + 80, 200, 60);
  }

  /**
   * 绘制等待界面
   */
  renderWaiting(game) {
    this.clear();
    
    // 标题
    this.drawText('等待玩家加入...', this.width/2, 80, { size: 32 });
    
    // 房间号
    this.drawText('房间号', this.width/2, 140, { size: 20, color: '#888' });
    this.drawText(game.roomId, this.width/2, 180, { size: 48, bold: true, color: this.colors.accent });
    
    // 玩家列表
    this.drawText('玩家列表', this.width/2, 260, { size: 20, color: '#888' });
    game.players.forEach((player, i) => {
      const y = 300 + i * 40;
      this.drawText(player.nickname, this.width/2, y, { size: 24 });
    });
    
    // 人数
    this.drawText(`${game.players.length} 人已加入`, this.width/2, 500, { size: 20, color: '#888' });
  }

  /**
   * 绘制游戏界面
   */
  renderPlaying(game) {
    this.clear();
    
    // 倒计时
    const minutes = Math.floor(game.countdown / 60);
    const seconds = game.countdown % 60;
    this.drawText(`${minutes}:${seconds.toString().padStart(2, '0')}`, this.width/2, 40, { size: 36, bold: true });
    
    // 角色
    const roleText = game.playerRole === PlayerRole.CAT ? '🐱 你是猫' : '🐭 你是老鼠';
    this.drawText(roleText, this.width/2, 90, { 
      size: 24, 
      color: game.playerRole === PlayerRole.CAT ? this.colors.cat : this.colors.mouse 
    });
    
    // 玩家列表
    this.drawText('玩家', this.width/2, 140, { size: 20, color: '#888' });
    
    game.players.forEach((player, i) => {
      const y = 180 + i * 50;
      const isMe = player.id === game.playerId;
      const isCat = player.role === PlayerRole.CAT;
      
      // 背景
      this.ctx.fillStyle = isMe ? 'rgba(255,255,255,0.1)' : 'transparent';
      this.ctx.fillRect(20, y - 20, this.width - 40, 40);
      
      // 角色
      const emoji = isCat ? '🐱' : '🐭';
      this.drawText(`${emoji} ${player.nickname}`, 60, y, { size: 22, align: 'left' });
      
      // 状态
      if (player.isCaught) {
        this.drawText('已抓获', this.width - 60, y, { size: 18, color: this.colors.accent, align: 'right' });
      } else if (isMe) {
        this.drawText('你', this.width - 60, y, { size: 18, color: this.colors.mouse, align: 'right' });
      }
    });
    
    // 底部提示
    if (game.playerRole === PlayerRole.CAT) {
      this.drawText('点击玩家可以抓捕', this.width/2, this.height - 60, { size: 18, color: '#888' });
    } else {
      this.drawText('快跑！别被猫抓到！', this.width/2, this.height - 60, { size: 18, color: '#888' });
    }
  }

  /**
   * 绘制结束界面
   */
  renderEnded(game) {
    this.clear();
    
    const isWinner = game.playerRole === PlayerRole.CAT 
      ? game.players.filter(p => p.role === PlayerRole.MOUSE && p.isCaught).length === game.players.filter(p => p.role === PlayerRole.MOUSE).length
      : !game.isCaught;
    
    // 结果
    if (isWinner) {
      this.drawText('🎉 胜利！', this.width/2, 150, { size: 48, bold: true, color: '#4ecdc4' });
    } else {
      this.drawText('😢 失败', this.width/2, 150, { size: 48, bold: true, color: '#ff6b6b' });
    }
    
    // 统计
    const catScore = game.players.filter(p => p.role === PlayerRole.MOUSE && p.isCaught).length;
    const mouseScore = game.players.filter(p => p.role === PlayerRole.MOUSE && !p.isCaught).length;
    
    this.drawText(`猫抓获: ${catScore} 只老鼠`, this.width/2, 250, { size: 24 });
    this.drawText(`老鼠存活: ${mouseScore} 只`, this.width/2, 290, { size: 24 });
  }
}

module.exports = { Renderer };