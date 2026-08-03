<template>
  <ContentWrap>
    <div class="mb-16px flex items-center justify-between">
      <div>
        <div class="text-18px font-bold">MCP 服务</div>
        <div class="mt-6px text-13px text-gray-500">仅管理区域指标采集平台固定服务，不支持自定义命令或路径</div>
      </div>
      <el-button :loading="loading" @click="loadStatus"><Icon icon="ep:refresh" class="mr-5px" />刷新</el-button>
    </div>
    <el-card v-loading="loading" shadow="never">
      <template #header>服务状态</template>
      <el-descriptions v-if="status" :column="2" border>
        <el-descriptions-item label="服务名称">{{ status.serviceName }}</el-descriptions-item>
        <el-descriptions-item label="服务标识">{{ status.serviceId }}</el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="stateTagType">{{ stateLabel }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ status.changedAt || '暂无' }}</el-descriptions-item>
      </el-descriptions>
      <el-empty v-else description="暂无服务状态" />
      <div v-if="status" class="mt-18px">
        <el-button v-hasPermi="['eco:mcp:manage']" type="primary" :loading="operating" :disabled="status.state === 'RUNNING'" @click="handleStart">启动服务</el-button>
        <el-button v-hasPermi="['eco:mcp:manage']" :loading="operating" :disabled="status.state !== 'RUNNING'" @click="handleStop">停止服务</el-button>
      </div>
    </el-card>
  </ContentWrap>
</template>

<script lang="ts" setup>
import * as McpApi from '@/api/eco/mcp'

defineOptions({ name: 'EcoMcp' })

const message = useMessage()
const loading = ref(false)
const operating = ref(false)
const status = ref<McpApi.EcoMcpStatusVO>()

const stateLabel = computed(() => ({ RUNNING: '运行中', STOPPED: '已停止', UNAVAILABLE: '不可用' })[status.value?.state || 'UNAVAILABLE'])
const stateTagType = computed(() => ({ RUNNING: 'success', STOPPED: 'info', UNAVAILABLE: 'danger' })[status.value?.state || 'UNAVAILABLE'] as 'success' | 'info' | 'danger')

const loadStatus = async () => {
  loading.value = true
  try {
    status.value = await McpApi.getMcpStatus()
  } finally {
    loading.value = false
  }
}

const handleStart = async () => {
  operating.value = true
  try {
    status.value = await McpApi.startMcp()
    message.success('MCP 服务已启动')
  } finally {
    operating.value = false
  }
}

const handleStop = async () => {
  try {
    await message.confirm('确认停止固定 MCP 服务？')
    operating.value = true
    await McpApi.stopMcp()
    await loadStatus()
    message.success('MCP 服务已停止')
  } catch {
    // 用户取消确认时无需提示。
  } finally {
    operating.value = false
  }
}

onMounted(loadStatus)
</script>
