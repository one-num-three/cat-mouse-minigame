/**
 * 微信小游戏适配器
 * 提供类浏览器环境
 */

window = window || {};
window.canvas = wx.createCanvas();
window.innerWidth = window.canvas.width;
window.innerHeight = window.canvas.height;

// 创建 Image 构造函数
window.Image = function() {
  return wx.createImage();
};

// 创建 Audio 构造函数
window.Audio = function(src) {
  const innerAudioContext = wx.createInnerAudioContext();
  innerAudioContext.src = src;
  return innerAudioContext;
};

// localStorage
window.localStorage = {
  getItem: function(key) {
    return wx.getStorageSync(key);
  },
  setItem: function(key, value) {
    wx.setStorageSync(key, value);
  },
  removeItem: function(key) {
    wx.removeStorageSync(key);
  }
};

// XMLHttpRequest
window.XMLHttpRequest = function() {
  return wx.createRequest ? wx.createRequest() : null;
};

// 屏幕信息
window.devicePixelRatio = 1;

// requestAnimationFrame
window.requestAnimationFrame = function(callback) {
  return requestAnimationFrame(callback);
};

// 适配 touch 事件
if (!window.addEventListener) {
  window.addEventListener = function(type, handler) {
    if (type === 'touchstart') {
      wx.onTouchStart(handler);
    } else if (type === 'touchmove') {
      wx.onTouchMove(handler);
    } else if (type === 'touchend') {
      wx.onTouchEnd(handler);
    }
  };
  window.removeEventListener = function(type, handler) {
    // 小游戏没有移除监听的方法
  };
}

module.exports = window;