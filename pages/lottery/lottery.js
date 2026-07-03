Page({
  data: {
    inputText: '',
    parsedOptions: [],
    modes: ['抽取后不放回', '抽取后可放回'],
    modeIdx: 0,
    remaining: [],
    drawn: [],
    animating: false,
    showResult: false,
    resultText: '',
    rollingText: '',
    poolOpen: true,
    drawnOpen: false
  },

  onShow() {
    const saved = wx.getStorageSync('lottery_options')
    if (saved && Array.isArray(saved) && saved.length > 0) {
      const text = saved.join('\n')
      this.setData({ inputText: text })
      this.parseInput(text)
    }
  },

  onHide() {
    wx.setStorageSync('lottery_options', this.data.parsedOptions)
  },

  setInput(e) {
    const text = e.detail.value
    this.setData({ inputText: text })
    this.parseInput(text)
  },

  parseInput(text) {
    const items = text.split(/[\n,，]/).map(s => s.trim()).filter(s => s.length > 0)
    this.setData({
      parsedOptions: items,
      remaining: items.slice(),
      drawn: []
    })
  },

  changeMode(e) {
    this.setData({ modeIdx: parseInt(e.detail.value) })
  },

  draw() {
    if (this.data.animating || this.data.remaining.length === 0) return
    this.setData({ animating: true, showResult: false })

    const isReplace = this.data.modeIdx === 1
    let remaining = this.data.remaining.slice()

    // 文字滚动动画 1.2s，先快后慢
    const duration = 1200
    const start = Date.now()
    let interval = 50 // 初始快速

    const tick = () => {
      const elapsed = Date.now() - start
      const randIdx = Math.floor(Math.random() * remaining.length)
      const preview = remaining[randIdx]
      this.setData({ rollingText: preview })

      if (elapsed >= duration) {
        clearInterval(timer)
        // 最终抽取
        const finalIdx = Math.floor(Math.random() * remaining.length)
        const result = remaining[finalIdx]
        let newRemaining, newDrawn
        if (isReplace) {
          newRemaining = remaining
          newDrawn = this.data.drawn
        } else {
          remaining.splice(finalIdx, 1)
          newRemaining = remaining
          newDrawn = [...this.data.drawn, result]
        }
        this.setData({
          remaining: newRemaining,
          drawn: newDrawn,
          animating: false,
          showResult: true,
          resultText: result,
          rollingText: ''
        })
      } else {
        // 先快后慢：随时间推移增大间隔
        clearInterval(timer)
        const progress = elapsed / duration
        interval = 50 + Math.floor(progress * 150) // 50ms → 200ms
        timer = setInterval(tick, interval)
      }
    }

    let timer = setInterval(tick, interval)
  },

  drawAgain() {
    this.setData({ showResult: false }, () => this.draw())
  },

  resetDraw() {
    this.parseInput(this.data.inputText)
    this.setData({ showResult: false })
  },

  dismissResult() { this.setData({ showResult: false }) },
  togglePool() { this.setData({ poolOpen: !this.data.poolOpen }) },
  toggleDrawn() { this.setData({ drawnOpen: !this.data.drawnOpen }) }
})
