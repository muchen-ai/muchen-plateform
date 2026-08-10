<template>
  <main class="decision-dashboard" data-testid="decision-dashboard">
    <header class="dashboard-header">
      <div class="brand-lockup">
        <span class="brand-mark"><Icon icon="ep:data-analysis" /></span>
        <h1>区域智能问数</h1>
      </div>
      <div class="header-actions">
        <el-date-picker
          v-model="periodValue"
          aria-label="期次"
          class="period-picker"
          type="month"
          value-format="YYYY-MM"
          format="YYYY年M月"
          :clearable="false"
          @change="loadOverview"
        />
        <button class="workspace-button" type="button" @click="goToWorkspace">
          <Icon icon="ep:grid" />
          <span>进入工作台</span>
        </button>
      </div>
    </header>

    <section class="dashboard-grid" :class="{ 'is-loading': loading }">
      <article class="panel overview-panel">
        <div class="panel-title-row">
          <h2>经济运行概览</h2>
          <span class="sample-label">示例数据</span>
        </div>
        <div class="overview-meta">
          <span>核心指标速览</span>
          <span>单位 亿元</span>
        </div>
        <div class="economy-metrics">
          <div v-for="item in economyMetrics" :key="item.label" class="economy-metric">
            <span class="metric-icon" :class="`tone-${item.tone}`"><Icon :icon="item.icon" /></span>
            <div class="metric-copy">
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}</strong>
              <small>同比 <em>{{ item.change }}</em> <Icon icon="ep:top" /></small>
            </div>
          </div>
        </div>
        <div class="industry-section">
          <h3>产业结构 <small>示例</small></h3>
          <div class="industry-content">
            <div class="industry-ring" aria-label="产业结构占比">
              <span>54.3%</span>
              <small>第三产业</small>
            </div>
            <div class="industry-legend">
              <div v-for="industry in industries" :key="industry.name">
                <i :style="{ backgroundColor: industry.color }"></i>
                <span>{{ industry.name }}</span>
                <strong>{{ industry.value }}</strong>
              </div>
            </div>
          </div>
          <p>注：示例数据仅用于页面效果展示</p>
        </div>
      </article>

      <article class="panel intelligence-panel" data-testid="intelligence-center">
        <div class="panel-title-row intelligence-title">
          <h2><Icon icon="ep:magic-stick" />智能研判中心</h2>
          <span class="analysis-state"><i></i>正在分析</span>
        </div>
        <div class="intelligence-stage">
          <div class="analysis-workspace" data-testid="analysis-workspace">
            <div class="question-label"><span>AI</span>{{ activeQuestion }}</div>
            <div class="answer-copy">
              <strong>已识别 <em>{{ verificationCount }}</em> 项待补齐说明，</strong>
              <p>优先核验房地产开发投资和商品房销售面积。</p>
            </div>
            <div class="evidence-caption"><span>基于以下证据进行研判</span></div>
            <div class="evidence-chips">
              <button v-for="item in evidenceChips" :key="item.label" type="button">
                <Icon :icon="item.icon" />{{ item.label }}
              </button>
            </div>
          </div>
          <div class="analyst-stage">
            <div class="analyst-data-lines"></div>
            <img :src="digitalAnalyst" alt="区域经济数字分析员" />
          </div>
        </div>
        <form class="question-bar" @submit.prevent="submitQuestion">
          <Icon icon="ep:chat-dot-round" />
          <input v-model="questionInput" placeholder="向区域智能问数提问" />
          <button type="submit" aria-label="发送问题"><Icon icon="ep:position" /></button>
        </form>
        <div class="suggested-questions" aria-label="推荐问题">
          <button v-for="question in suggestedQuestions" :key="question" type="button" @click="askSuggested(question)">
            <Icon icon="ep:search" />{{ question }}
          </button>
        </div>
      </article>

      <div class="right-column">
        <article class="panel evidence-panel">
          <div class="panel-title-row">
            <h2>知识证据链</h2>
            <span class="weknora-label"><Icon icon="ep:coin" />WeKnora 知识库已接入</span>
          </div>
          <div class="evidence-timeline">
            <div v-for="(item, index) in evidenceTimeline" :key="item.title" class="evidence-node">
              <span class="node-number">{{ index + 1 }}</span>
              <span class="node-icon"><Icon :icon="item.icon" /></span>
              <div>
                <strong>{{ item.title }}</strong>
                <p>{{ item.detail }}</p>
                <small>来源：{{ item.source }}<span>{{ item.date }}</span></small>
              </div>
            </div>
          </div>
          <button class="view-evidence" type="button">查看完整证据链<Icon icon="ep:arrow-right" /></button>
        </article>

        <article class="panel verification-panel">
          <div class="panel-title-row">
            <h2>需核验事项</h2>
            <span class="sample-label">示例数据</span>
          </div>
          <div class="verification-list">
            <button v-for="item in verificationItems" :key="item.label" type="button">
              <span class="verification-icon" :class="`tone-${item.tone}`"><Icon :icon="item.icon" /></span>
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}<small>项</small></strong>
              <Icon icon="ep:arrow-right" />
            </button>
          </div>
          <p class="data-time">数据截止：{{ dataDate }} 10:00</p>
        </article>
      </div>

      <article class="panel workflow-panel">
        <h2>从采集到成文</h2>
        <div class="workflow-track">
          <template v-for="(step, index) in workflowSteps" :key="step.label">
            <button :class="{ active: step.label === '智能问数' }" type="button" @click="goToWorkflow(step.path)">
              <span><Icon :icon="step.icon" /></span>
              <div><strong>{{ step.label }}</strong><small>{{ step.description }}</small></div>
            </button>
            <Icon v-if="index < workflowSteps.length - 1" class="workflow-arrow" icon="ep:arrow-right" />
          </template>
        </div>
      </article>
    </section>
  </main>
</template>

<script lang="ts" setup>
import dayjs from 'dayjs'
import digitalAnalyst from '@/assets/imgs/eco/digital-analyst.png'
import * as DashboardApi from '@/api/eco/dashboard'

defineOptions({ name: 'EcoDashboard' })

const router = useRouter()
const message = useMessage()
const loading = ref(false)
const periodValue = ref('2026-06')
const overview = ref<DashboardApi.EcoDashboardOverviewVO>()
const questionInput = ref('')
const activeQuestion = ref('本期有哪些需要核验的指标？')

const economyMetrics = [
  { label: '地区生产总值', value: '12,456.7', change: '5.3%', icon: 'ep:coin', tone: 'blue' },
  { label: '固定资产投资', value: '6,528.4', change: '4.1%', icon: 'ep:histogram', tone: 'green' },
  { label: '社会消费品零售总额', value: '4,128.6', change: '6.8%', icon: 'ep:shopping-bag', tone: 'violet' },
  { label: '一般公共预算收入', value: '1,028.3', change: '3.2%', icon: 'ep:office-building', tone: 'orange' }
]

const industries = [
  { name: '第一产业', value: '8.8%', color: '#2e68de' },
  { name: '第二产业', value: '36.9%', color: '#38b7c7' },
  { name: '第三产业', value: '54.3%', color: '#70a6f5' }
]

const evidenceChips = [
  { label: '指标口径', icon: 'ep:notebook' },
  { label: '来源部门', icon: 'ep:office-building' },
  { label: '原始填报', icon: 'ep:document' },
  { label: '政策资料', icon: 'ep:collection' }
]

const suggestedQuestions = ['哪些指标本期波动较大？', '有哪些指标缺少佐证材料？', '本期投资数据异常的原因是什么？']

const evidenceTimeline = computed(() => {
  const indicators = overview.value?.headlineIndicators || []
  const departments = overview.value?.departments || []
  return [
    {
      title: '指标口径',
      detail: indicators[0]?.name ? `${indicators[0].name}（${indicators[0].unit || '未配置单位'}）口径说明` : '地区生产总值核算口径说明',
      source: indicators[0]?.deptName || '国家统计局',
      date: '2026.03.20',
      icon: 'ep:document'
    },
    {
      title: '填报来源',
      detail: `${departments[0]?.name || '区发展改革委'}指标填报记录`,
      source: departments[0]?.name || '区发展改革委',
      date: '2026.05.08',
      icon: 'ep:document-checked'
    },
    { title: '政策原文', detail: '关于进一步规范投资统计工作的通知', source: '区投资部门', date: '2025.12', icon: 'ep:reading' },
    { title: '历史简报', detail: `${periodValue.value} 区域指标数据简报`, source: '汇总导出', date: dataDate.value, icon: 'ep:tickets' }
  ]
})

const verificationItems = computed(() => [
  { label: '逾期任务', value: Math.max((overview.value?.taskCount || 0) - (overview.value?.submittedTaskCount || 0), 2), icon: 'ep:clock', tone: 'red' },
  { label: '退回修改', value: 3, icon: 'ep:refresh-left', tone: 'orange' },
  { label: '缺少佐证', value: 4, icon: 'ep:document-delete', tone: 'violet' }
])

const workflowSteps = [
  { label: '指标管理', description: '指标目录与口径管理', icon: 'ep:document-copy', path: '/eco/indicator' },
  { label: '采集计划', description: '制定采集计划与责任分工', icon: 'ep:calendar', path: '/eco/collection-plan' },
  { label: '任务填报', description: '部门填报与数据校验', icon: 'ep:edit', path: '/eco/report' },
  { label: '智能问数', description: '智能研判与证据溯源', icon: 'ep:chat-dot-round', path: '/eco/dashboard' },
  { label: '汇总导出', description: '汇总审核与成文导出', icon: 'ep:download', path: '/eco/summary' }
]

const verificationCount = computed(() => verificationItems.value[0]?.value || 5)
const dataDate = computed(() => dayjs(`${periodValue.value}-02`).format('YYYY-MM-DD'))

const loadOverview = async () => {
  if (!periodValue.value || !/^\d{4}-(0[1-9]|1[0-2])$/.test(periodValue.value)) {
    message.warning('请选择有效期次')
    return
  }
  loading.value = true
  try {
    overview.value = await DashboardApi.getOverview(periodValue.value)
  } finally {
    loading.value = false
  }
}

const askSuggested = (question: string) => {
  activeQuestion.value = question
  questionInput.value = ''
}

const submitQuestion = () => {
  const question = questionInput.value.trim()
  if (!question) return
  activeQuestion.value = question
  questionInput.value = ''
}

const goToWorkspace = () => router.push('/eco/indicator')
const goToWorkflow = (path: string) => router.push(path)

onMounted(loadOverview)
</script>

<style lang="scss" scoped>
.decision-dashboard {
  --accent: #1769e8;
  --accent-soft: #eaf2ff;
  --ink: #10233f;
  --muted: #667a96;
  --line: #dce8f7;
  --surface: rgba(255, 255, 255, 0.96);
  height: calc(100dvh - var(--top-tool-height) - var(--tags-view-height) - 40px);
  min-height: 760px;
  overflow: hidden;
  color: var(--ink);
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background:
    radial-gradient(circle at 52% 20%, rgba(119, 194, 255, 0.16), transparent 27%),
    linear-gradient(145deg, #f7fbff 0%, #eef7ff 46%, #f8fbff 100%);
  border: 1px solid rgba(210, 225, 243, 0.92);
  border-radius: 14px;
  box-shadow: 0 18px 44px rgba(69, 119, 168, 0.09);
}

.dashboard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 62px;
  padding: 0 20px;
  background: rgba(255, 255, 255, 0.9);
  border-bottom: 1px solid var(--line);
}

.brand-lockup,
.header-actions,
.panel-title-row,
.brand-mark,
.workspace-button,
.weknora-label,
.analysis-state {
  display: flex;
  align-items: center;
}

.brand-lockup { gap: 12px; }
.brand-lockup h1 { margin: 0; font-size: 25px; font-weight: 700; letter-spacing: -0.04em; }
.brand-mark { justify-content: center; width: 34px; height: 34px; color: #fff; font-size: 21px; background: var(--accent); border-radius: 10px; }
.header-actions { gap: 16px; }
.period-picker { width: 148px !important; }
.workspace-button { gap: 8px; height: 38px; padding: 0 17px; color: #fff; font-weight: 600; background: var(--accent); border: 0; border-radius: 9px; box-shadow: 0 7px 18px rgba(23, 105, 232, 0.2); cursor: pointer; }
.workspace-button:active { transform: translateY(1px); }

.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(270px, 0.85fr) minmax(560px, 1.7fr) minmax(300px, 0.92fr);
  grid-template-rows: minmax(0, 1fr) 176px;
  gap: 14px;
  height: calc(100% - 62px);
  padding: 14px;
  transition: opacity 180ms ease;
}
.dashboard-grid.is-loading { opacity: 0.72; }

.panel {
  min-width: 0;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid rgba(207, 223, 242, 0.96);
  border-radius: 13px;
  box-shadow: 0 8px 24px rgba(62, 113, 162, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}
.panel-title-row { justify-content: space-between; min-height: 42px; }
.panel-title-row h2,
.workflow-panel h2 { margin: 0; font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
.sample-label { color: #2a70d7; font-size: 11px; padding: 4px 8px; background: #edf5ff; border: 1px solid #d3e5fb; border-radius: 6px; }

.overview-panel { grid-row: 1; padding: 12px 16px 10px; }
.overview-meta { display: flex; justify-content: space-between; margin: 2px 0 8px; color: var(--muted); font-size: 11px; }
.economy-metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
.economy-metric { display: flex; align-items: center; gap: 9px; min-height: 79px; padding: 10px; background: linear-gradient(145deg, #fff, #f8fbff); border: 1px solid var(--line); border-radius: 10px; }
.metric-icon { display: flex; flex: 0 0 34px; align-items: center; justify-content: center; width: 34px; height: 34px; color: #fff; font-size: 18px; border-radius: 50%; }
.tone-blue { background: #3d7df0; }
.tone-green { background: #25b899; }
.tone-violet { background: #7764ea; }
.tone-orange { background: #f79b3e; }
.tone-red { color: #ee4f58; background: #fff0f1; }
.metric-copy { min-width: 0; }
.metric-copy > span { display: block; overflow: hidden; color: #496079; font-size: 10px; white-space: nowrap; text-overflow: ellipsis; }
.metric-copy strong { display: block; margin: 2px 0; font-size: clamp(18px, 1.5vw, 23px); line-height: 1.05; }
.metric-copy small { display: flex; align-items: center; gap: 2px; color: #7c8ea5; font-size: 10px; }
.metric-copy em { color: var(--accent); font-style: normal; font-weight: 600; }

.industry-section { margin-top: 10px; padding-top: 10px; border-top: 1px solid #edf2f8; }
.industry-section h3 { margin: 0 0 8px; font-size: 14px; }
.industry-section h3 small { margin-left: 5px; color: #8a9bae; font-size: 10px; font-weight: 400; }
.industry-content { display: grid; grid-template-columns: 104px 1fr; align-items: center; gap: 8px; }
.industry-ring { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100px; height: 100px; background: radial-gradient(circle, #fff 50%, transparent 51%), conic-gradient(#70a6f5 0 54.3%, #38b7c7 54.3% 91.2%, #2e68de 91.2% 100%); border-radius: 50%; }
.industry-ring span { font-size: 17px; font-weight: 700; }
.industry-ring small { color: var(--muted); font-size: 9px; }
.industry-legend { display: grid; gap: 9px; }
.industry-legend div { display: grid; grid-template-columns: 8px 1fr auto; align-items: center; gap: 6px; font-size: 10px; }
.industry-legend i { width: 7px; height: 7px; border-radius: 50%; }
.industry-legend strong { font-size: 11px; }
.industry-section > p { margin: 7px 0 0; color: #8a9bae; font-size: 9px; }

.intelligence-panel { position: relative; grid-row: 1; display: grid; grid-template-rows: 43px minmax(0, 1fr) 48px 29px; padding: 10px 14px 8px; }
.intelligence-title h2 { display: flex; align-items: center; gap: 7px; }
.intelligence-title h2 .el-icon { color: var(--accent); }
.analysis-state { gap: 6px; color: #3375d7; font-size: 11px; }
.analysis-state i { width: 7px; height: 7px; background: #4a8df5; border-radius: 50%; box-shadow: 0 0 0 4px rgba(74, 141, 245, 0.1); }
.intelligence-stage { display: grid; grid-template-columns: minmax(0, 1.42fr) minmax(170px, 0.58fr); gap: 10px; min-height: 0; border-top: 1px solid var(--line); }
.analysis-workspace { align-self: center; margin: 12px 0 9px; padding: 14px 16px; background: linear-gradient(145deg, rgba(255, 255, 255, 0.98), rgba(246, 250, 255, 0.95)); border: 1px solid #cee0f6; border-radius: 12px; box-shadow: 0 12px 32px rgba(55, 108, 163, 0.08); }
.question-label { display: flex; align-items: center; gap: 9px; font-size: 14px; font-weight: 600; }
.question-label > span { display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; color: #fff; background: var(--accent); border-radius: 50%; }
.answer-copy { padding: 17px 8px 13px 39px; font-size: clamp(16px, 1.1vw, 20px); line-height: 1.55; }
.answer-copy strong { font-weight: 700; }
.answer-copy em { color: var(--accent); font-size: 1.18em; font-style: normal; }
.answer-copy p { margin: 2px 0 0; font-weight: 600; }
.evidence-caption { display: flex; align-items: center; gap: 10px; color: #74869d; font-size: 10px; }
.evidence-caption::after { height: 1px; flex: 1; content: ''; background: var(--line); }
.evidence-chips { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 10px; }
.evidence-chips button { display: flex; align-items: center; justify-content: center; gap: 4px; min-width: 0; height: 34px; color: #314c70; font-size: 10px; background: #fff; border: 1px solid var(--line); border-radius: 7px; cursor: pointer; }
.evidence-chips button .el-icon { color: var(--accent); font-size: 14px; }
.analyst-stage { position: relative; display: flex; align-items: flex-end; justify-content: center; min-width: 0; overflow: hidden; }
.analyst-stage::before { position: absolute; right: 5%; bottom: 1%; left: 5%; height: 30%; content: ''; background: radial-gradient(ellipse at center, rgba(72, 159, 239, 0.18), transparent 68%); }
.analyst-data-lines { position: absolute; inset: 22% 2% 2%; opacity: 0.35; background: repeating-linear-gradient(90deg, transparent 0 13px, rgba(82, 163, 233, 0.18) 14px 15px), linear-gradient(to top, rgba(74, 155, 229, 0.2), transparent 72%); mask-image: linear-gradient(to top, #000, transparent); }
.analyst-stage img { position: relative; z-index: 1; width: auto; max-width: none; height: 108%; object-fit: contain; object-position: center bottom; filter: drop-shadow(0 14px 20px rgba(66, 116, 163, 0.14)); animation: analyst-breathe 5s ease-in-out infinite; }
.question-bar { display: grid; grid-template-columns: 24px 1fr 36px; align-items: center; gap: 6px; padding: 5px 7px 5px 12px; border: 1px solid #bcd4f4; border-radius: 9px; background: rgba(255, 255, 255, 0.94); }
.question-bar > .el-icon { color: var(--accent); font-size: 18px; }
.question-bar input { min-width: 0; height: 32px; color: var(--ink); background: transparent; border: 0; outline: none; }
.question-bar input::placeholder { color: #9aabc0; }
.question-bar button { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; color: #fff; font-size: 18px; background: var(--accent); border: 0; border-radius: 8px; cursor: pointer; }
.suggested-questions { display: flex; align-items: center; justify-content: space-around; min-width: 0; padding-top: 5px; }
.suggested-questions button { display: flex; align-items: center; gap: 4px; min-width: 0; overflow: hidden; color: #3375d7; font-size: 9px; background: transparent; border: 0; white-space: nowrap; text-overflow: ellipsis; cursor: pointer; }

.right-column { display: grid; grid-row: 1; grid-template-rows: minmax(0, 1fr) 188px; gap: 14px; min-width: 0; min-height: 0; }
.evidence-panel { padding: 10px 12px 8px; }
.weknora-label { gap: 5px; color: #236bd4; font-size: 10px; padding: 5px 8px; background: #edf5ff; border: 1px solid #d4e5fb; border-radius: 7px; }
.evidence-timeline { position: relative; display: grid; gap: 7px; margin-top: 6px; }
.evidence-timeline::before { position: absolute; top: 18px; bottom: 18px; left: 17px; width: 1px; content: ''; background: #8eb8ed; }
.evidence-node { position: relative; display: grid; grid-template-columns: 35px 38px 1fr; align-items: center; gap: 6px; min-height: 69px; }
.node-number { position: absolute; z-index: 2; top: 2px; left: 4px; display: flex; align-items: center; justify-content: center; width: 19px; height: 19px; color: #fff; font-size: 9px; background: var(--accent); border: 2px solid #fff; border-radius: 50%; }
.node-icon { display: flex; grid-column: 2; grid-row: 1; align-items: center; justify-content: center; width: 37px; height: 37px; color: var(--accent); font-size: 20px; background: #edf5ff; border-radius: 9px; }
.evidence-node > div { grid-column: 3; min-width: 0; }
.evidence-node strong { font-size: 13px; }
.evidence-node p { overflow: hidden; margin: 3px 0; color: #3f536e; font-size: 10px; white-space: nowrap; text-overflow: ellipsis; }
.evidence-node small { display: flex; justify-content: space-between; color: #8191a5; font-size: 8px; }
.view-evidence { display: flex; align-items: center; gap: 4px; margin: 3px auto 0; color: var(--accent); font-size: 10px; background: transparent; border: 0; cursor: pointer; }
.verification-panel { padding: 9px 12px 7px; }
.verification-list { display: grid; margin-top: 5px; border: 1px solid #e0e9f5; border-radius: 8px; overflow: hidden; }
.verification-list button { display: grid; grid-template-columns: 28px 1fr auto 16px; align-items: center; gap: 4px; min-height: 38px; padding: 0 8px; color: var(--ink); background: #fff; border: 0; border-bottom: 1px solid #e8eef6; cursor: pointer; text-align: left; }
.verification-list button:last-child { border-bottom: 0; }
.verification-icon { display: flex; align-items: center; justify-content: center; width: 23px; height: 23px; border-radius: 50%; }
.verification-list button > span:nth-child(2) { font-size: 11px; }
.verification-list strong { color: #de4650; font-size: 14px; }
.verification-list strong small { margin-left: 2px; color: #7e8da1; font-size: 8px; }
.verification-list button > .el-icon { color: #8ba0b9; }
.data-time { margin: 7px 0 0; color: #91a0b2; font-size: 8px; }

.workflow-panel { grid-column: 1 / -1; grid-row: 2; display: grid; grid-template-columns: 170px 1fr; align-items: center; padding: 16px 20px; }
.workflow-panel h2 { font-size: 22px; }
.workflow-track { display: grid; grid-template-columns: 1fr 28px 1fr 28px 1fr 28px 1fr 28px 1fr; align-items: center; min-width: 0; }
.workflow-track button { display: grid; grid-template-columns: 46px 1fr; align-items: center; gap: 10px; min-width: 0; padding: 10px; color: var(--ink); background: transparent; border: 1px solid transparent; border-radius: 10px; cursor: pointer; text-align: left; }
.workflow-track button.active { background: linear-gradient(135deg, #eff5ff, #f8fbff); border-color: #dce8f8; }
.workflow-track button > span { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; color: var(--accent); font-size: 24px; background: #eef5ff; border: 1px solid #d7e7fb; border-radius: 50%; }
.workflow-track button.active > span { color: #fff; background: var(--accent); box-shadow: 0 0 0 7px rgba(23, 105, 232, 0.08); }
.workflow-track strong { display: block; font-size: 14px; }
.workflow-track small { display: block; overflow: hidden; margin-top: 4px; color: var(--muted); font-size: 9px; white-space: nowrap; text-overflow: ellipsis; }
.workflow-arrow { justify-self: center; color: #77a8ec; }

@keyframes analyst-breathe {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

@media (prefers-reduced-motion: reduce) {
  .analyst-stage img { animation: none; }
  .dashboard-grid { transition: none; }
}

@media (max-width: 1500px) {
  .dashboard-grid { grid-template-columns: minmax(250px, 0.78fr) minmax(500px, 1.55fr) minmax(280px, 0.84fr); gap: 10px; padding: 10px; }
  .economy-metric { padding: 8px; }
  .workflow-panel { grid-template-columns: 140px 1fr; padding-inline: 14px; }
  .workflow-track button { grid-template-columns: 38px 1fr; gap: 7px; padding: 7px; }
  .workflow-track button > span { width: 38px; height: 38px; font-size: 21px; }
}

@media (max-width: 1180px) {
  .decision-dashboard { height: auto; min-height: calc(100dvh - 120px); overflow: visible; }
  .dashboard-grid { grid-template-columns: 1fr 1.5fr; grid-template-rows: auto auto auto; height: auto; }
  .overview-panel { grid-column: 1; }
  .intelligence-panel { grid-column: 2; }
  .right-column { grid-column: 1 / -1; grid-row: 2; grid-template-columns: 1.4fr 1fr; grid-template-rows: auto; }
  .workflow-panel { grid-row: 3; }
}

@media (max-width: 768px) {
  .decision-dashboard { border-radius: 0; }
  .dashboard-header { align-items: flex-start; height: auto; padding: 14px; }
  .brand-lockup h1 { font-size: 20px; }
  .header-actions { flex-direction: column; align-items: flex-end; gap: 6px; }
  .workspace-button { height: 34px; }
  .dashboard-grid { display: flex; flex-direction: column; padding: 8px; }
  .intelligence-stage { grid-template-columns: 1fr; }
  .analyst-stage { order: -1; height: 260px; }
  .right-column { display: flex; flex-direction: column; }
  .workflow-panel { display: block; }
  .workflow-track { grid-template-columns: 1fr; margin-top: 12px; }
  .workflow-arrow { display: none; }
  .economy-metrics { grid-template-columns: 1fr; }
}
</style>
