const TOOLS = [
  { key: 'wheel',     icon: '◎', name: '随机转盘',     desc: '自定义选项，转出答案', color: '#00C9A7' },
  { key: 'coin',      icon: '⊙', name: '抛硬币',       desc: '快速二选一',           color: '#FF6F91' },
  { key: 'number',    icon: '#', name: '随机数字',     desc: '区间取值，精准随机',   color: '#FFB84D' },
  { key: 'lottery',   icon: '☰', name: '抽签摇号',     desc: '批量抽选，公平透明',   color: '#6C63FF' },
  { key: 'truthdare', icon: '?', name: '真心话大冒险', desc: '聚会游戏，刺激挑战',   color: '#26D0CE' },
  { key: 'pair',      icon: '∞', name: '随机组合',     desc: '两组元素随机配对',     color: '#FF8C42' }
]

Page({
  data: {
    tools: TOOLS,
    lastUsed: ''
  },
  onShow() {
    const last = wx.getStorageSync('lastUsedTool') || ''
    this.setData({ lastUsed: last })
  },
  goTool(e) {
    const tool = e.currentTarget.dataset.tool
    wx.setStorageSync('lastUsedTool', tool)
    wx.navigateTo({ url: `/pages/${tool}/${tool}` })
  }
})
