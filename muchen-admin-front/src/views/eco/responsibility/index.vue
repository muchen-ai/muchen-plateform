<template>
  <div class="eco-responsibility-page">
  <ContentWrap title="责任清单">
    <el-form ref="queryFormRef" :inline="true" :model="queryParams">
      <el-form-item label="责任部门" prop="sourceDeptName">
        <el-input v-model="queryParams.sourceDeptName" clearable placeholder="请输入部门名称" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="配置状态" prop="configStatus">
        <el-select v-model="queryParams.configStatus" clearable placeholder="请选择" style="width: 150px">
          <el-option label="已配置" value="READY" />
          <el-option label="待补充规则" value="PENDING_RULE" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button v-hasPermi="['eco:responsibility:import']" type="primary" @click="openImport">
          <Icon icon="ep:upload" class="mr-5px" />导入责任清单
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" border>
      <el-table-column label="专题" prop="topicName" min-width="150" />
      <el-table-column label="责任部门" prop="sourceDeptName" min-width="150" />
      <el-table-column label="一级指标" prop="primaryIndicatorName" min-width="180" />
      <el-table-column label="二级指标" prop="secondaryIndicatorName" min-width="180" show-overflow-tooltip />
      <el-table-column label="来源类型" prop="sourceType" width="100" />
      <el-table-column label="更新规则" prop="updateRule" width="120" />
      <el-table-column label="配置状态" width="120">
        <template #default="{ row }">
          <el-tag :type="row.configStatus === 'READY' ? 'success' : 'warning'">
            {{ row.configStatus === 'READY' ? '已配置' : '待补充规则' }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" :total="total" @pagination="getList" />
  </ContentWrap>

  <Dialog v-model="importVisible" title="导入责任清单" width="760px">
    <el-alert
      title="上传 Excel 后先预览，确认无误再导入。部门映射使用系统部门 ID，避免把来源文本直接写入权限字段。"
      type="info"
      :closable="false"
    />
    <el-upload
      ref="uploadRef"
      v-model:file-list="fileList"
      class="mt-12px"
      :auto-upload="false"
      :limit="1"
      accept=".xls,.xlsx"
      :on-exceed="handleExceed"
      :on-change="handleFileChange"
      :on-remove="handleFileRemove"
    >
      <el-button><Icon icon="ep:document-add" class="mr-5px" />选择 Excel</el-button>
      <template #tip><div class="el-upload__tip">支持 .xls、.xlsx，单个文件不超过 20MB</div></template>
    </el-upload>

    <template v-if="preview">
      <el-divider content-position="left">预览结果</el-divider>
      <el-space wrap>
        <el-tag>总行数 {{ preview.total }}</el-tag>
        <el-tag type="success">可导入 {{ preview.validCount }}</el-tag>
        <el-tag :type="preview.errorCount ? 'danger' : 'info'">错误 {{ preview.errorCount }}</el-tag>
      </el-space>
      <el-alert
        v-if="preview.errorCount && preview.validCount"
        class="mt-12px"
        :title="`存在 ${preview.errorCount} 行错误，本次将导入 ${preview.validCount} 条有效责任项。`"
        type="warning"
        :closable="false"
      />
      <el-table v-if="preview.errors.length" :data="preview.errors" class="mt-12px" max-height="180" size="small">
        <el-table-column prop="rowNumber" label="行号" width="80" />
        <el-table-column prop="deptName" label="部门" width="160" />
        <el-table-column prop="primaryIndicatorName" label="一级指标" />
        <el-table-column prop="message" label="错误" />
      </el-table>
      <el-form v-if="preview.validCount" class="mt-12px" label-position="top">
        <el-form-item label="部门映射（JSON：部门名称 → system_dept ID）" required>
          <el-input v-model="mappingText" type="textarea" :rows="4" placeholder="例如：{&quot;市统计局&quot;: 1}" />
        </el-form-item>
      </el-form>
    </template>

    <template #footer>
      <el-button :loading="loadingImport" @click="previewFile">预览</el-button>
      <el-button type="primary" :loading="loadingImport" :disabled="!preview || preview.validCount === 0" @click="confirmImport">确认导入</el-button>
      <el-button @click="importVisible = false">取消</el-button>
    </template>
  </Dialog>
  </div>
</template>

<script lang="ts" setup>
import * as ResponsibilityApi from '@/api/eco/responsibility'

defineOptions({ name: 'EcoResponsibility' })

const message = useMessage()
const loading = ref(true)
const loadingImport = ref(false)
const total = ref(0)
const list = ref<any[]>([])
const queryFormRef = ref()
const queryParams = reactive({ pageNo: 1, pageSize: 10, sourceDeptName: undefined as string | undefined, configStatus: undefined as string | undefined })
const importVisible = ref(false)
const uploadRef = ref()
const fileList = ref<any[]>([])
const selectedFile = ref<File>()
const preview = ref<ResponsibilityApi.EcoResponsibilityImportPreviewVO>()
const mappingText = ref('{}')

const getList = async () => {
  loading.value = true
  try {
    const data = await ResponsibilityApi.getResponsibilityPage(queryParams)
    list.value = data.list || []
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

const openImport = () => {
  importVisible.value = true
  fileList.value = []
  selectedFile.value = undefined
  preview.value = undefined
  mappingText.value = '{}'
}

const handleFileChange = (file: any) => {
  selectedFile.value = file.raw
  preview.value = undefined
}

const handleFileRemove = () => {
  selectedFile.value = undefined
  preview.value = undefined
}

const handleExceed = () => message.warning('一次只能选择一个文件')

const previewFile = async () => {
  if (!selectedFile.value) {
    message.warning('请先选择 Excel 文件')
    return
  }
  loadingImport.value = true
  try {
    preview.value = await ResponsibilityApi.previewResponsibilityImportFile(selectedFile.value)
    if (preview.value.errorCount) {
      message.warning(`发现 ${preview.value.errorCount} 行错误，将仅导入 ${preview.value.validCount} 条有效责任项`)
    }
  } finally {
    loadingImport.value = false
  }
}

const confirmImport = async () => {
  if (!preview.value) return
  let deptMappings: Record<string, number>
  try {
    deptMappings = JSON.parse(mappingText.value)
  } catch {
    message.error('部门映射 JSON 格式不正确')
    return
  }
  if (!deptMappings || Array.isArray(deptMappings) || Object.values(deptMappings).some((id) => !Number.isInteger(id) || id <= 0)) {
    message.error('部门映射必须是“部门名称: 正整数 ID”')
    return
  }
  loadingImport.value = true
  try {
    const count = await ResponsibilityApi.confirmResponsibilityImport({ rows: preview.value.validRows, deptMappings })
    message.success(`成功导入 ${count} 条责任项`)
    importVisible.value = false
    await getList()
  } finally {
    loadingImport.value = false
  }
}

onMounted(getList)
</script>
