Page({
  data: {
    animating: false,
    showResult: false,
    resultText: '',
    lastResult: '',
    coinAnim: '' // '', 'flip-front', 'flip-back'
  },

  onShow() {
    const saved = wx.getStorageSync('coin_result') || ''
    this.setData({ lastResult: saved })
  },

  flip() {
    if (this.data.animating) return
    this.setData({
      animating: true,
      showResult: false,
      coinAnim: ''
    })

    const isFront = Math.random() < 0.5
    const result = isFront ? '正面 🌞' : '反面 🌙'

    // 强制重排后启动动画
    setTimeout(() => {
      this.setData({ coinAnim: isFront ? 'flip-front' : 'flip-back' })
    }, 30)

    // 动画结束
    setTimeout(() => {
      this.setData({
        animating: false,
        showResult: true,
        resultText: result,
        lastResult: result
      })
      wx.setStorageSync('coin_result', result)
    }, 1550)
  },

  flipAgain() {
    this.setData({ showResult: false }, () => this.flip())
  },

  dismissResult() {
    this.setData({ showResult: false })
  }
})
