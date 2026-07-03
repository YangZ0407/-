const PRESET_A = ['厕所', '厨房', '阳台', '客厅', '卧室', '楼顶']
const PRESET_B = ['唱歌', '跳舞', '读书', '做饭', '瑜伽', '睡觉']

Page({
  data: {
    listA: PRESET_A.slice(),
    listB: PRESET_B.slice(),
    inputA: '',
    inputB: '',
    resultA: '',
    resultB: '',
    animating: false,
    rollingA: '',
    rollingB: ''
  },

  /* ===== 列表 A 操作 ===== */
  onInputA(e) { this.setData({ inputA: e.detail.value }) },
  addA() {
    const val = this.data.inputA.trim()
    if (!val) return
    if (this.data.listA.length >= 20) {
      wx.showToast({ title: '最多20项', icon: 'none' })
      return
    }
    this.setData({ listA: this.data.listA.concat(val.slice(0, 10)), inputA: '' })
  },
  confirmA(e) { if (e.detail.value) this.addA() },
  delA(e) {
    const idx = e.currentTarget.dataset.index
    const list = this.data.listA
    list.splice(idx, 1)
    this.setData({ listA: list })
  },

  /* ===== 列表 B 操作 ===== */
  onInputB(e) { this.setData({ inputB: e.detail.value }) },
  addB() {
    const val = this.data.inputB.trim()
    if (!val) return
    if (this.data.listB.length >= 20) {
      wx.showToast({ title: '最多20项', icon: 'none' })
      return
    }
    this.setData({ listB: this.data.listB.concat(val.slice(0, 10)), inputB: '' })
  },
  confirmB(e) { if (e.detail.value) this.addB() },
  delB(e) {
    const idx = e.currentTarget.dataset.index
    const list = this.data.listB
    list.splice(idx, 1)
    this.setData({ listB: list })
  },

  /* ===== 随机组合 ===== */
  pair() {
    if (this.data.animating) return
    if (this.data.listA.length === 0 || this.data.listB.length === 0) {
      wx.showToast({ title: '两组都不能为空', icon: 'none' })
      return
    }

    this.setData({ animating: true, resultA: '', resultB: '' })

    const listA = this.data.listA
    const listB = this.data.listB
    const duration = 800
    const start = Date.now()
    let interval = 50

    const tick = () => {
      const elapsed = Date.now() - start
      const idxA = Math.floor(Math.random() * listA.length)
      const idxB = Math.floor(Math.random() * listB.length)
      this.setData({
        rollingA: listA[idxA],
        rollingB: listB[idxB]
      })

      if (elapsed >= duration) {
        clearInterval(timer)
        const finalA = Math.floor(Math.random() * listA.length)
        const finalB = Math.floor(Math.random() * listB.length)
        this.setData({
          animating: false,
          resultA: listA[finalA],
          resultB: listB[finalB],
          rollingA: '',
          rollingB: ''
        })
      } else {
        clearInterval(timer)
        const progress = elapsed / duration
        interval = 50 + Math.floor(progress * 100)
        timer = setInterval(tick, interval)
      }
    }

    let timer = setInterval(tick, interval)
  }
})
