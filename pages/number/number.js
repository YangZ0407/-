Page({
  data: {
    minVal: '1',
    maxVal: '100',
    count: 1,
    repeatable: true,
    results: [],
    animating: false,
    history: [],
    historyOpen: false
  },

  onShow() {
    const saved = wx.getStorageSync('number_config')
    if (saved) {
      this.setData({
        minVal: saved.min || '1',
        maxVal: saved.max || '100',
        repeatable: saved.repeatable !== undefined ? saved.repeatable : true
      })
    }
  },

  onHide() {
    wx.setStorageSync('number_config', {
      min: this.data.minVal,
      max: this.data.maxVal,
      repeatable: this.data.repeatable
    })
  },

  setMin(e) { this.setData({ minVal: e.detail.value }) },
  setMax(e) { this.setData({ maxVal: e.detail.value }) },
  incCount() { if (this.data.count < 10) this.setData({ count: this.data.count + 1 }) },
  decCount() { if (this.data.count > 1) this.setData({ count: this.data.count - 1 }) },
  toggleRepeat(e) { this.setData({ repeatable: e.detail.value }) },

  generate() {
    if (this.data.animating) return
    let min = parseInt(this.data.minVal) || 1
    let max = parseInt(this.data.maxVal) || 100
    if (isNaN(min)) min = 1
    if (isNaN(max)) max = 100
    // 自动纠错：min > max 时交换
    if (min > max) {
      const t = min; min = max; max = t
      this.setData({ minVal: String(min), maxVal: String(max) })
    }
    const count = this.data.count
    const repeat = this.data.repeatable
    // 不可重复模式：范围 < 数量时提示
    if (!repeat && max - min + 1 < count) {
      wx.showToast({ title: '范围太小，无法不重复', icon: 'none' })
      return
    }

    this.setData({ animating: true })

    // 滚动动画：60ms 间隔生成随机预览值，0.8s 后停止
    const duration = 800
    const start = Date.now()
    const interval = setInterval(() => {
      const values = []
      for (let i = 0; i < count; i++) {
        values.push(Math.floor(Math.random() * (max - min + 1)) + min)
      }
      this.setData({ results: values.map(v => ({ val: v })) })

      if (Date.now() - start >= duration) {
        clearInterval(interval)
        // 最终结果
        let finalVals = []
        if (repeat) {
          for (let i = 0; i < count; i++) {
            finalVals.push(Math.floor(Math.random() * (max - min + 1)) + min)
          }
        } else {
          // Fisher-Yates 洗牌
          const pool = []
          for (let i = min; i <= max; i++) pool.push(i)
          for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]]
          }
          finalVals = pool.slice(0, count)
        }
        this.setData({
          results: finalVals.map(v => ({ val: v })),
          animating: false
        })
        // 加入会话历史
        const hist = this.data.history.concat([finalVals])
        this.setData({ history: hist })
      }
    }, 60)
  },

  toggleHistory() {
    this.setData({ historyOpen: !this.data.historyOpen })
  }
})
