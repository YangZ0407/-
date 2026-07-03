const TRUTH_QUESTIONS = [
  '你最近撒过的最大的谎是什么？',
  '你暗恋过在场的人吗？',
  '你做过最尴尬的事是什么？',
  '你最害怕什么？',
  '你手机里最不想让别人看到什么？',
  '你最后悔的一件事是什么？',
  '你做过最疯狂的事是什么？',
  '你对在场谁的印象最好？',
  '你偷看过别人的手机吗？',
  '你撒谎时有什么小动作？',
  '你最想改掉自己什么缺点？',
  '你有过几段恋情？',
  '你最受不了什么样的人？',
  '你做过最丢脸的梦是什么？',
  '如果可以隐形一天你会做什么？',
  '你最近一次哭是因为什么？'
]

const DARE_QUESTIONS = [
  '模仿在场一位成员的动作',
  '用土味情话对右边的人表白',
  '学一种动物的叫声持续10秒',
  '做10个俯卧撑',
  '用唱歌的方式说出你今天吃了什么',
  '给最近联系的人发"我想你了"',
  '学一段绕口令：四是四，十是十',
  '原地转圈5次然后走直线',
  '用夸张的方式赞美左边的人',
  '假装你是新闻主播播报天气预报',
  '保持一个搞笑表情10秒',
  '倒着说一遍你的名字',
  '模仿一个表情包给大家看',
  '用婴儿的语气说"我要喝奶奶"',
  '给在场的人讲一个冷笑话',
  '单脚站立30秒不许倒'
]

Page({
  data: {
    mode: 'truth', // 'truth' or 'dare'
    currentText: '',
    animating: false,
    rollingText: ''
  },

  switchMode(e) {
    const mode = e.currentTarget.dataset.mode
    if (mode === this.data.mode) return
    this.setData({ mode, currentText: '' })
  },

  draw() {
    if (this.data.animating) return
    this.setData({ animating: true })

    const pool = this.data.mode === 'truth' ? TRUTH_QUESTIONS : DARE_QUESTIONS
    const duration = 800
    const start = Date.now()
    let interval = 50

    const tick = () => {
      const elapsed = Date.now() - start
      const idx = Math.floor(Math.random() * pool.length)
      this.setData({ rollingText: pool[idx] })

      if (elapsed >= duration) {
        clearInterval(timer)
        const finalIdx = Math.floor(Math.random() * pool.length)
        this.setData({
          animating: false,
          currentText: pool[finalIdx],
          rollingText: ''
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
