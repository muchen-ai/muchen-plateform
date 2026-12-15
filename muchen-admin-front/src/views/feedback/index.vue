<template>
  <ContentWrap v-if="canQuery" title="意见反馈">
    <div class="flex flex-wrap items-center justify-between gap-12px mb-16px">
      <el-radio-group v-model="query.status" @change="search">
        <el-radio-button label="全部" value="all" />
        <el-radio-button v-for="(label, i) in labels" :key="i" :label="label" :value="i" />
      </el-radio-group>
      <el-button :loading="loading" @click="getList">刷新</el-button>
    </div>
    <el-table v-loading="loading" :data="rows" row-key="id" :empty-text="emptyText">
      <el-table-column label="编号" prop="id" width="92" />
      <el-table-column label="会员编号" prop="memberId" width="112" />
      <el-table-column label="反馈内容" prop="content" min-width="220" show-overflow-tooltip />
      <el-table-column label="提交时间" prop="createTime" width="182" :formatter="dateFormatter" />
      <el-table-column label="状态" width="96">
        <template #default="{ row }">{{ labels[row.status] }}</template>
      </el-table-column>
      <el-table-column label="操作" width="80" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="open(row.id)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      v-model:page="query.pageNo"
      v-model:limit="query.pageSize"
      :total="total"
      @pagination="getList"
    />
    <el-drawer v-model="visible" title="反馈详情" size="min(100%, 520px)" :before-close="close">
      <div v-loading="reading" class="min-h-120px">
        <template v-if="ticket">
          <p class="text-sm text-[var(--el-text-color-secondary)]">
            会员 {{ ticket.memberId }} · {{ formatDate(new Date(ticket.createTime)) }} ·
            {{ labels[ticket.status] }}
          </p>
          <p class="message">{{ ticket.content }}</p>
          <el-skeleton
            v-if="ticket.attachmentIds?.length && !images.length && !imageError"
            :rows="1"
            animated
          />
          <div v-if="images.length" class="flex flex-wrap gap-8px mb-16px">
            <el-image
              v-for="(url, i) in images"
              :key="url"
              :src="url"
              fit="cover"
              class="w-96px h-96px cursor-pointer"
              :preview-src-list="images"
              :initial-index="i"
              preview-teleported
            />
          </div>
          <el-alert v-if="imageError" title="部分附件加载失败，请重新打开详情" type="warning" />
          <template v-if="ticket.status === 2">
            <el-divider content-position="left">回复内容</el-divider>
            <p class="message">{{ ticket.reply }}</p>
          </template>
          <el-input
            v-else-if="ticket.status === 1 && canReply"
            v-model="draft"
            type="textarea"
            :rows="6"
            :disabled="saving"
            placeholder="输入给用户的回复"
            maxlength="1000"
            show-word-limit
          />
        </template>
        <el-empty v-else-if="!reading" description="详情加载失败，请重新打开" />
      </div>
      <template #footer>
        <el-button :disabled="saving" @click="close">关闭</el-button>
        <el-button
          v-if="ticket?.status === 0 && canAccept"
          type="primary"
          :loading="saving"
          @click="submit"
        >
          受理反馈
        </el-button>
        <el-button
          v-if="ticket?.status === 1 && canReply"
          type="primary"
          :disabled="!draft.trim()"
          :loading="saving"
          @click="submit"
        >
          发送回复
        </el-button>
      </template>
    </el-drawer>
  </ContentWrap>
  <el-empty v-else description="当前账号没有查询反馈的权限" />
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { checkPermi } from '@/utils/permission'
import { dateFormatter, formatDate } from '@/utils/formatTime'
import * as Feedback from '@/api/feedback'

defineOptions({ name: 'Feedback' })

const labels = ['待处理', '处理中', '已回复']
const canQuery = computed(() => checkPermi(['feedback:ticket:query']))
const canAccept = computed(() => checkPermi(['feedback:ticket:accept']))
const canReply = computed(() => checkPermi(['feedback:ticket:reply']))
const query = reactive({
  pageNo: 1,
  pageSize: 10,
  status: 'all' as 'all' | Feedback.Ticket['status']
})
const rows = ref<Feedback.Ticket[]>([])
const total = ref(0)
const loading = ref(false)
const emptyText = ref('')
let listRequest = 0

const getList = async () => {
  if (!canQuery.value) return
  const current = ++listRequest
  loading.value = true
  try {
    const { pageNo, pageSize, status } = query
    const data = await Feedback.getPage({
      pageNo,
      pageSize,
      status: status === 'all' ? undefined : status
    })
    if (current !== listRequest) return
    if (!data.list.length && pageNo > 1 && data.total <= (pageNo - 1) * pageSize) {
      query.pageNo = Math.max(1, Math.ceil(data.total / pageSize))
      await getList()
      return
    }
    rows.value = data.list
    total.value = data.total
    emptyText.value = '暂无符合条件的反馈'
  } catch {
    if (current !== listRequest) return
    rows.value = []
    total.value = 0
    emptyText.value = '加载失败，请刷新重试'
  } finally {
    if (current === listRequest) loading.value = false
  }
}

const search = () => {
  query.pageNo = 1
  getList()
}

const visible = ref(false)
const reading = ref(false)
const saving = ref(false)
const ticket = ref<Feedback.TicketDetail>()
const draft = ref('')
const images = ref<string[]>([])
const imageError = ref(false)
let detailRequest = 0

const clearDetail = () => {
  detailRequest++
  ticket.value = undefined
  imageError.value = false
  images.value.forEach((url) => URL.revokeObjectURL(url))
  images.value = []
}

const dispose = () => {
  visible.value = false
  draft.value = ''
  clearDetail()
}

const close = () => {
  if (!saving.value) dispose()
}

const loadImages = async (ids: number[], current: number) => {
  // 附件仅经鉴权请求读取，不将令牌放进图片 URL。
  const files = await Promise.allSettled(ids.map(Feedback.getAttachment))
  if (current !== detailRequest) return
  for (const file of files) {
    if (file.status === 'fulfilled' && file.value.type.startsWith('image/')) {
      images.value.push(URL.createObjectURL(file.value))
    } else {
      imageError.value = true
    }
  }
}

const open = async (id: number) => {
  clearDetail()
  const current = detailRequest
  visible.value = true
  reading.value = true
  try {
    const data = await Feedback.getDetail(id)
    if (current !== detailRequest) return
    ticket.value = data
    if (data.attachmentIds?.length) loadImages(data.attachmentIds, current)
  } catch {
    // 失败时保留抽屉中的重试提示。
  } finally {
    if (current === detailRequest) reading.value = false
  }
}

const submit = async () => {
  const item = ticket.value
  if (!item || saving.value) return
  const reply = draft.value.trim()
  const accept = item.status === 0 && canAccept.value
  if (!accept && !(item.status === 1 && canReply.value && reply && reply.length <= 1000)) return
  saving.value = true
  try {
    if (accept) await Feedback.accept(item.id)
    else await Feedback.reply(item.id, reply)
    ElMessage.success(accept ? '已受理' : '回复已发送')
    draft.value = ''
  } catch {
    // 另一位管理员可能刚刚处理了该反馈。保留未发送的草稿，重新获取可用操作。
  } finally {
    await Promise.all([getList(), visible.value && open(item.id)])
    saving.value = false
  }
}

onMounted(getList)
onBeforeUnmount(dispose)
onDeactivated(dispose)
</script>

<style scoped>
.message {
  margin: 16px 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  line-height: 1.7;
}
</style>
