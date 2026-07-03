const COLORS = ['#00C9A7', '#FF6F91', '#FFB84D', '#6C63FF', '#26D0CE', '#FF8C42', '#845EF7', '#FFD93D']

const TEMPLATES = [
  { name: '午饭吃什么', options: ['米饭套餐', '面条', '麻辣烫', '快餐', '沙拉', '饺子', '盖饭', '粥'] },
  { name: '奶茶选什么', options: ['珍珠奶茶', '椰果奶茶', '烧仙草', '奶绿', '柠檬茶', '抹茶拿铁', '芝士莓莓', '杨枝甘露'] },
  { name: '谁去取外卖', options: ['小明', '小红', '小张', '小李', '小王', '小赵', '小刘', '小陈'] },
  { name: '真心话大冒险', options: ['真心话', '大冒险'] },
  { name: '家务分配', options: ['洗碗', '拖地', '擦桌', '倒垃圾', '做饭', '晾衣服', '叠衣服', '刷马桶'] },
  { name: '今天先做啥', options: ['写代码', '看书', '运动', '看电影', '听歌', '睡觉', '逛街', '打游戏'] }
]

Page({
  data: {
    options: ['选项A', '选项B', '选项C', '选项D'],
    colors: COLORS,
    animating: false,
    showResult: false,
    showTpl: false,
    resultText: '',
    templates: TEMPLATES,
    inputVal: ''
  },

  onReady() { this.initCanvas() },
  onShow() { this.restoreState() },
  onHide() { this.saveState() },
  onUnload() { this.saveState() },

  /* ===== Canvas 初始化 ===== */
  initCanvas() {
    const query = this.createSelectorQuery()
    query.select('#wheelCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res[0]) return
      const canvas = res[0].node
      const ctx = canvas.getContext('2d')
      const dpr = wx.getSystemInfoSync().pixelRatio
      canvas.width = res[0].width * dpr
      canvas.height = res[0].height * dpr
      ctx.scale(dpr, dpr)
      this.canvas = canvas
      this.ctx = ctx
      this.cw = res[0].width
      this.ch = res[0].height
      this.angle = 0
      this.drawWheel(0)
    })
  },

  /* ===== 绘制转盘 ===== */
  drawWheel(rotate) {
    const ctx = this.ctx
    const cw = this.cw
    const ch = this.ch
    const options = this.data.options
    if (!ctx) return
    const cx = cw / 2, cy = ch / 2
    const r = Math.min(cx, cy) - 12
    const n = options.length || 1
    const arc = (2 * Math.PI) / n

    ctx.clearRect(0, 0, cw, ch)
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(rotate)

    for (let i = 0; i < n; i++) {
      const start = i * arc
      const end = start + arc
      // 扇形
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, r, start, end)
      ctx.closePath()
      ctx.fillStyle = COLORS[i % COLORS.length]
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'
      ctx.lineWidth = 2
      ctx.stroke()

      // 文字
      ctx.save()
      ctx.rotate(start + arc / 2)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#0A0D14'
      ctx.font = `bold ${Math.min(14, 130 / n)}px sans-serif`
      ctx.fillText(options[i] || `选项${i + 1}`, r - 18, 5)
      ctx.restore()
    }

    // 中心圆点
    ctx.beginPath()
    ctx.arc(0, 0, 22, 0, 2 * Math.PI)
    ctx.fillStyle = '#0A0D14'
    ctx.fill()
    ctx.strokeStyle = '#00C9A7'
    ctx.lineWidth = 3
    ctx.stroke()

    ctx.restore()

    // 指针（固定在顶部 12 点方向）
    ctx.beginPath()
    ctx.moveTo(cx, cy - r - 6)
    ctx.lineTo(cx - 12, cy - r + 16)
    ctx.lineTo(cx + 12, cy - r + 16)
    ctx.closePath()
    ctx.fillStyle = '#FF6F91'
    ctx.fill()
    ctx.strokeStyle = '#0A0D14'
    ctx.lineWidth = 2
    ctx.stroke()
  },

  /* ===== 转动动画 ===== */
  spin() {
    if (this.data.animating || this.data.options.length < 2) return
    if (!this.ctx) return
    this.setData({ animating: true, showResult: false })

    const n = this.data.options.length
    const spinAngle = Math.random() * 2 * Math.PI + 8 * Math.PI
    const startAngle = this.angle || 0
    const duration = 2500
    const startTime = Date.now()
    const canvas = this.canvas

    const animate = () => {
      const elapsed = Date.now() - startTime
      const t = Math.min(elapsed / duration, 1)
      const ease = 1 - Math.pow(1 - t, 3) // ease-out cubic
      const current = startAngle + spinAngle * ease
      this.angle = current
      this.drawWheel(current)

      if (t < 1) {
        // 微信小程序需用 canvas.requestAnimationFrame，不存在时回退 setTimeout
        if (canvas && canvas.requestAnimationFrame) {
          this.animFrame = canvas.requestAnimationFrame(animate)
        } else {
          this.animFrame = setTimeout(animate, 16)
        }
      } else {
        // 命中检测
        const arc = (2 * Math.PI) / n
        const norm = ((current % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
        const pointerAngle = (2 * Math.PI - norm + Math.PI / 2) % (2 * Math.PI)
        const idx = Math.floor(pointerAngle / arc) % n
        this.setData({
          animating: false,
          showResult: true,
          resultText: this.data.options[idx] || '选项' + (idx + 1)
        })
      }
    }
    animate()
  },

  spinAgain() {
    this.setData({ showResult: false }, () => this.spin())
  },

  /* ===== 选项编辑 ===== */
  onInput(e) {
    this.setData({ inputVal: e.detail.value })
  },

  addOption() {
    const val = this.data.inputVal.trim()
    if (!val) return
    if (this.data.options.length >= 8) {
      wx.showToast({ title: '最多8项', icon: 'none' })
      return
    }
    const opts = this.data.options.concat(val.slice(0, 10))
    this.setData({ options: opts, inputVal: '' }, () => this.drawWheel(this.angle || 0))
  },

  confirmAdd(e) {
    // 回车确认
    if (e.detail.value) {
      this.addOption()
    }
  },

  delOption(e) {
    const idx = e.currentTarget.dataset.index
    const opts = this.data.options
    if (opts.length <= 2) return
    opts.splice(idx, 1)
    this.angle = 0
    this.setData({ options: opts }, () => this.drawWheel(0))
  },

  resetOptions() {
    this.angle = 0
    this.setData({
      options: ['选项A', '选项B', '选项C', '选项D'],
      showResult: false,
      inputVal: ''
    }, () => this.drawWheel(0))
  },

  /* ===== 模板 ===== */
  showTemplates() { this.setData({ showTpl: true }) },
  closeTpl() { this.setData({ showTpl: false }) },
  useTemplate(e) {
    const tpl = this.data.templates[e.currentTarget.dataset.index]
    const opts = tpl.options.slice(0, 8)
    this.angle = 0
    this.setData({ options: opts, showTpl: false, showResult: false }, () => this.drawWheel(0))
  },

  /* ===== 弹窗关闭 ===== */
  dismissResult() { this.setData({ showResult: false }) },

  /* ===== 本地存储 ===== */
  saveState() {
    wx.setStorageSync('wheel_options', this.data.options)
  },
  restoreState() {
    try {
      const saved = wx.getStorageSync('wheel_options')
      if (saved && Array.isArray(saved) && saved.length >= 2) {
        this.setData({ options: saved }, () => {
          if (this.ctx) this.drawWheel(this.angle || 0)
        })
      }
    } catch (e) {}
  }
})
