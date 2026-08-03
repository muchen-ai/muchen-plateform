<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f8f9fc' }">
    <empty-reporting-form-prototype-canvas
      v-if="isEmptyPrototypeCanvas"
      @go-back="goBack"
      @save-draft="saveDraft"
      @open-camera="openPrototypeCamera"
      @open-validation="openPrototypeValidation"
    />
    <reporting-validation-prototype-canvas
      v-else-if="isValidationPrototypeCanvas"
      @go-back="goBack"
      @save-draft="saveDraft"
      @open-camera="openPrototypeCamera"
      @open-completed="openPrototypeCompleted"
    />
    <completed-reporting-form-prototype-canvas
      v-else-if="isCompletedPrototypeCanvas"
      @go-back="goBack"
      @save-draft="saveDraft"
      @open-camera="openPrototypeCamera"
      @open-success="openPrototypeSuccess"
    />
    <ocr-backfilled-reporting-form-prototype-canvas
      v-else-if="isOcrBackfilledPrototypeCanvas"
      @go-back="goBack"
      @save-draft="saveDraft"
      @open-camera="openPrototypeCamera"
      @open-success="openPrototypeSuccess"
    />
    <view
      v-else-if="isReportingScene"
      class="reporting-form-page"
      :class="{
        'reporting-form-page--validation': hasValidationErrors,
        'reporting-form-page--completed': hasCompletedValues,
        'reporting-form-page--ocr-filled': isOcrFilledScene,
        'reporting-form-page--live': liveFixture,
      }"
    >
      <view class="reporting-form-header">
        <view
          class="reporting-form-header__back"
          aria-label="返回"
          role="button"
          tabindex="0"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="36" color="#10233f" />
        </view>
        <view class="reporting-form-header__copy">
          <text class="reporting-form-header__title">指标填报</text>
          <text class="reporting-form-header__subtitle">{{ fixture.task.title }}</text>
        </view>
        <text
          class="reporting-form-header__tag"
          :class="{ 'reporting-form-header__tag--completed': hasCompletedValues }"
        >
          {{ fixture.task.status }}
        </text>
      </view>

      <view class="reporting-form-content">
        <view v-if="liveErrorMessage" class="reporting-form-live-error">
          <uni-icons type="info-filled" size="20" color="#bd6d1a" />
          <text>{{ liveErrorMessage }}</text>
        </view>
        <view class="reporting-task-summary">
          <view class="reporting-task-summary__row">
            <text class="reporting-task-summary__label">统计周期</text>
            <text class="reporting-task-summary__value">{{ summaryPeriod }}</text>
          </view>
          <view class="reporting-task-summary__row">
            <text class="reporting-task-summary__label">责任部门</text>
            <text class="reporting-task-summary__value">{{ fixture.task.department }}</text>
          </view>
          <view class="reporting-task-summary__deadline">
            <uni-icons type="refreshempty" size="27" color="#eb6b3d" />
            <text>截止时间：{{ fixture.task.deadline }}</text>
          </view>
        </view>

        <view v-if="isOcrFilledScene" class="reporting-form-recognition">
          <view class="reporting-form-recognition__icon">
            <uni-icons type="camera" size="24" color="#ffffff" />
          </view>
          <text>{{ fixture.recognitionMessage }}</text>
        </view>

        <view
          class="reporting-form-card reporting-form-data-card"
          :class="{ 'reporting-form-data-card--validation': hasValidationErrors }"
        >
          <view class="reporting-form-section-title">
            <view class="reporting-form-section-title__bar" />
            <text>本期数据</text>
          </view>

          <template v-for="(field, index) in fixture.fields" :key="field.key">
            <view class="reporting-form-field" :class="`reporting-form-field--${field.key}`">
              <view class="reporting-form-field__label">
                <text>{{ field.label }}</text>
                <text v-if="field.required" class="reporting-form-field__required">*</text>
              </view>

              <view
                v-if="field.type === 'number' || field.type === 'text'"
                class="reporting-form-control"
                :class="{
                  'reporting-form-control--invalid': validationErrors[field.key],
                }"
              >
                <input
                  class="reporting-form-input"
                  :type="field.type === 'number' ? 'number' : 'text'"
                  :value="formValues[field.key]"
                  :placeholder="field.placeholder"
                  placeholder-class="reporting-form-placeholder"
                  @input="updateValue(field.key, $event)"
                />
                <text class="reporting-form-control__suffix">{{ field.suffix }}</text>
              </view>

              <picker
                v-else
                class="reporting-form-picker"
                :range="field.key === 'period' ? fixture.periods : fixture.sources"
                @change="selectOption(field.key, $event)"
              >
                <view
                  class="reporting-form-control reporting-form-control--picker"
                  :class="{
                    'reporting-form-control--invalid': validationErrors[field.key],
                  }"
                >
                  <text :class="{ 'is-placeholder': !formValues[field.key] }">
                    {{ formValues[field.key] || field.placeholder }}
                  </text>
                  <uni-icons type="bottom" size="28" color="#10233f" />
                </view>
              </picker>
              <view v-if="validationErrors[field.key]" class="reporting-form-field-error">
                <uni-icons type="info-filled" size="33" color="#db594c" />
                <text>{{ validationErrors[field.key] }}</text>
              </view>
            </view>
            <view v-if="index < fixture.fields.length - 1" class="reporting-form-field-separator" />
          </template>
        </view>

        <view class="reporting-form-card reporting-form-note-card">
          <view class="reporting-form-section-title">
            <view class="reporting-form-section-title__bar" />
            <text>补充说明</text>
          </view>
          <view class="reporting-form-note">
            <text class="reporting-form-note__label">数据说明</text>
            <textarea
              class="reporting-form-textarea"
              :value="formValues.note"
              placeholder="请说明数据变化原因或口径信息"
              placeholder-class="reporting-form-placeholder"
              @input="updateValue('note', $event)"
            />
          </view>
          <view
            v-if="liveFixture && fixture.attachments && fixture.attachments.length"
            class="reporting-form-attachment-list"
          >
            <view
              v-for="attachment in fixture.attachments"
              :key="attachment.id"
              class="reporting-form-attachment"
            >
              <view class="reporting-form-attachment__copy">
                <uni-icons type="paperclip" size="28" color="#276dec" />
                <view>
                  <text class="reporting-form-attachment__name">{{ attachment.name }}</text>
                  <text class="reporting-form-attachment__meta">{{ attachment.meta }}</text>
                </view>
              </view>
              <text
                class="reporting-form-attachment__remove"
                aria-label="删除附件"
                role="button"
                @tap.stop="removeAttachment(attachment.id)"
                >删除</text
              >
            </view>
          </view>
          <view
            class="reporting-form-upload"
            :class="{ 'reporting-form-upload--linked': isOcrFilledScene }"
            :aria-label="isOcrFilledScene ? 'OCR原始图片' : '上传来源附件'"
            role="button"
            tabindex="0"
            @tap="handleUpload"
            @keydown.enter.prevent="handleUpload"
            @keydown.space.prevent="handleUpload"
          >
            <view class="reporting-form-upload__icon">
              <uni-icons type="upload" size="42" color="#276dec" />
            </view>
            <template v-if="isOcrFilledScene">
              <text class="reporting-form-upload__title">{{ fixture.attachment.name }}</text>
              <text class="reporting-form-upload__hint">{{ fixture.attachment.meta }}</text>
            </template>
            <template v-else>
              <text class="reporting-form-upload__title">上传来源附件</text>
              <text class="reporting-form-upload__hint">
                {{
                  liveFixture
                    ? '支持图片、PDF、Excel、Word、ZIP，单个文件不超过10MB'
                    : '支持图片、PDF，单个文件不超过20MB'
                }}
              </text>
            </template>
          </view>
        </view>

        <view v-if="hasCompletedValues" class="reporting-form-validation-status">
          <view class="reporting-form-validation-status__icon">
            <uni-icons type="checkmarkempty" size="24" color="#ffffff" />
          </view>
          <text>{{ fixture.validationMessage }}</text>
        </view>

        <view class="reporting-form-actions">
          <button
            class="reporting-form-action reporting-form-action--draft"
            tabindex="0"
            @tap="saveDraft"
            @keydown.enter.prevent="saveDraft"
            @keydown.space.prevent="saveDraft"
          >
            保存草稿
          </button>
          <button
            class="reporting-form-action reporting-form-action--camera"
            tabindex="0"
            @tap="openCamera"
            @keydown.enter.prevent="openCamera"
            @keydown.space.prevent="openCamera"
          >
            <uni-icons type="camera" size="30" color="#e77a3f" />
            <text>拍照智能填报</text>
          </button>
        </view>
        <button
          class="reporting-form-submit"
          tabindex="0"
          @tap="submitForm"
          @keydown.enter.prevent="submitForm"
          @keydown.space.prevent="submitForm"
        >
          <text>提交审核</text>
          <uni-icons type="checkmarkempty" size="31" color="#ffffff" />
          <uni-icons type="checkmarkempty" size="31" color="#ffffff" />
        </button>
        <view
          v-if="hasValidationErrors"
          class="reporting-form-example"
          aria-label="使用已填写示例"
          role="button"
          tabindex="0"
          @tap="useFilledExample"
          @keydown.enter.prevent="useFilledExample"
          @keydown.space.prevent="useFilledExample"
        >
          使用已填写示例
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import EmptyReportingFormPrototypeCanvas from '@/region/components/empty-reporting-form-prototype-canvas.vue';
  import ReportingValidationPrototypeCanvas from '@/region/components/reporting-validation-prototype-canvas.vue';
  import CompletedReportingFormPrototypeCanvas from '@/region/components/completed-reporting-form-prototype-canvas.vue';
  import OcrBackfilledReportingFormPrototypeCanvas from '@/region/components/ocr-backfilled-reporting-form-prototype-canvas.vue';
  import {
    createCompletedReportingFormFixture,
    createEmptyReportingFormFixture,
    createOcrBackfilledReportingFormFixture,
    getReportingSubmissionFeedback,
    getReportingValidationErrors,
    readPrototypeScene,
  } from '@/region/mock/reporting';
  import {
    loadReportingForm,
    uploadReportingAttachment,
    loadReportingAttachments,
    deleteReportingAttachment,
    saveReportingDraft,
    submitReportingTask,
  } from '@/region/shared/reporting-form-live';

  const emptyFixture = createEmptyReportingFormFixture();
  const completedFixture = createCompletedReportingFormFixture();
  const ocrBackfilledFixture = createOcrBackfilledReportingFormFixture();
  const prototypeScene = ref('empty');
  const isEmptyPrototypeCanvas = ref(false);
  const isValidationPrototypeCanvas = ref(false);
  const isCompletedPrototypeCanvas = ref(false);
  const isOcrBackfilledPrototypeCanvas = ref(false);
  const isEmptyScene = computed(() => prototypeScene.value === 'empty');
  const isValidationScene = computed(() => prototypeScene.value === 'validation');
  const isCompletedScene = computed(() => prototypeScene.value === 'manual-complete');
  const isOcrFilledScene = computed(() => prototypeScene.value === 'ocr-filled');
  const hasCompletedValues = computed(() => isCompletedScene.value || isOcrFilledScene.value);
  const isReportingScene = computed(
    () =>
      isEmptyScene.value ||
      isValidationScene.value ||
      isCompletedScene.value ||
      isOcrFilledScene.value,
  );
  const prototypeFixture = computed(() => {
    if (isOcrFilledScene.value) return ocrBackfilledFixture;
    if (isCompletedScene.value) return completedFixture;
    return emptyFixture;
  });
  const liveFixture = ref(null);
  const liveTaskId = ref('');
  const liveErrorMessage = ref('');
  const attachmentBusy = ref(false);
  const fixture = computed(() => liveFixture.value || prototypeFixture.value);
  const createFormValues = (targetFixture) =>
    Object.freeze({
      ...Object.fromEntries(targetFixture.fields.map((field) => [field.key, field.value])),
      note: targetFixture.note,
    });
  const formValues = ref(createFormValues(emptyFixture));
  const validationErrors = ref(Object.freeze({}));
  const validationActive = ref(false);
  const hasValidationErrors = computed(() => Object.keys(validationErrors.value).length > 0);
  const summaryPeriod = computed(() => fixture.value.task.period || '请选择');

  const revalidateActiveForm = (nextValues) => {
    if (!validationActive.value) return;
    validationErrors.value = Object.freeze(getReportingValidationErrors(nextValues));
  };

  const updateValue = (key, event) => {
    const nextValues = Object.freeze({
      ...formValues.value,
      [key]: event.detail.value,
    });
    formValues.value = nextValues;
    revalidateActiveForm(nextValues);
  };

  const selectOption = (key, event) => {
    const options = key === 'period' ? fixture.value.periods : fixture.value.sources;
    const selected = options[Number(event.detail.value)] || '';
    const nextValues = Object.freeze({
      ...formValues.value,
      [key]: selected,
    });
    formValues.value = nextValues;
    revalidateActiveForm(nextValues);
  };

  const showFeedback = (title) => {
    uni.showToast({ title, icon: 'none' });
  };

  const saveDraft = async () => {
    if (liveFixture.value) {
      const result = await saveReportingDraft(liveTaskId.value, fixture.value, formValues.value);
      if (result.error) {
        showFeedback(result.error.message);
        return;
      }
    }
    showFeedback('草稿已保存');
  };
  const openCamera = () => showFeedback('拍照智能填报功能准备中');
  const openPrototypeCamera = () => {
    sheep.$router.go('/pages/region/ocr-camera', {
      prototypeScene: 'capture',
      prototypeVisual: '1',
    });
  };
  const openPrototypeValidation = () => {
    sheep.$router.go('/pages/region/reporting-form', {
      prototypeScene: 'validation',
      prototypeVisual: '1',
    });
  };
  const openPrototypeCompleted = () => {
    sheep.$router.go('/pages/region/reporting-form', {
      prototypeScene: 'manual-complete',
      prototypeVisual: '1',
    });
  };
  const openPrototypeSuccess = () => {
    sheep.$router.go('/pages/region/report-success', {
      prototypeScene: 'success',
      prototypeVisual: '1',
    });
  };
  const submitForm = async () => {
    validationActive.value = true;
    const nextValidationErrors = Object.freeze(getReportingValidationErrors(formValues.value));
    validationErrors.value = nextValidationErrors;
    if (Object.keys(nextValidationErrors).length > 0) {
      showFeedback(getReportingSubmissionFeedback(formValues.value));
      return;
    }
    if (hasCompletedValues.value) {
      sheep.$router.go('/pages/region/report-success', {
        prototypeScene: 'success',
        prototypeVisual: '1',
      });
      return;
    }
    if (liveFixture.value) {
      const result = await submitReportingTask(liveTaskId.value);
      if (result.error) {
        showFeedback(result.error.message);
        return;
      }
      showFeedback('提交成功');
      return;
    }
    showFeedback(getReportingSubmissionFeedback(formValues.value));
  };
  const useFilledExample = () => {
    formValues.value = Object.freeze({
      currentValue: '138.6',
      yearOnYear: '6.8',
      period: fixture.value.periods[0],
      source: fixture.value.sources[0],
      note: '数据经部门复核。',
    });
    validationErrors.value = Object.freeze({});
  };
  const showUploadFeedback = () =>
    showFeedback(isOcrFilledScene.value ? '已关联OCR原始图片' : '附件上传功能准备中');

  const chooseAttachmentPath = () =>
    new Promise((resolve, reject) => {
      const onSuccess = (result) => {
        const file = result?.tempFiles?.[0];
        const path = file?.path || result?.tempFilePaths?.[0] || '';
        path ? resolve(path) : reject(new Error('未选择附件'));
      };
      const onFail = (error) => reject(error || new Error('未选择附件'));
      if (typeof uni.chooseFile === 'function') {
        uni.chooseFile({ count: 1, type: 'all', success: onSuccess, fail: onFail });
        return;
      }
      uni.chooseImage({ count: 1, success: onSuccess, fail: onFail });
    });

  const handleUpload = async () => {
    if (!liveFixture.value) {
      showUploadFeedback();
      return;
    }
    if (attachmentBusy.value) return;
    attachmentBusy.value = true;
    try {
      const filePath = await chooseAttachmentPath();
      const result = await uploadReportingAttachment(liveTaskId.value, filePath);
      if (result.error) {
        showFeedback(result.error.message);
        return;
      }
      liveFixture.value = { ...liveFixture.value, attachments: result.attachments };
      showFeedback('附件已上传');
    } catch (error) {
      if (error?.message !== '未选择附件') showFeedback('附件上传失败，请稍后重试');
    } finally {
      attachmentBusy.value = false;
    }
  };

  const removeAttachment = async (attachmentId) => {
    if (attachmentBusy.value) return;
    attachmentBusy.value = true;
    try {
      const result = await deleteReportingAttachment(attachmentId);
      if (result.error) {
        showFeedback(result.error.message);
        return;
      }
      const refreshed = await loadReportingAttachments(liveTaskId.value);
      if (refreshed.error) {
        showFeedback(refreshed.error.message);
        return;
      }
      liveFixture.value = { ...liveFixture.value, attachments: refreshed.attachments };
      showFeedback('附件已删除');
    } finally {
      attachmentBusy.value = false;
    }
  };
  const goBack = () => sheep.$router.back();

  onLoad((options) => {
    isEmptyPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'empty';
    isValidationPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'validation';
    isCompletedPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'manual-complete';
    isOcrBackfilledPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'ocr-filled';
    prototypeScene.value = readPrototypeScene(options);
    liveTaskId.value = String(options?.taskId ?? '').trim();
    if (options?.prototypeVisual !== '1' && /^\d+$/.test(liveTaskId.value)) {
      loadReportingForm(options, emptyFixture).then((result) => {
        liveFixture.value = result.isDemo ? null : result.fixture;
        liveErrorMessage.value = result.error?.message || '';
        if (!result.isDemo) formValues.value = createFormValues(result.fixture);
      });
    }
    if (prototypeScene.value === 'validation') {
      validationActive.value = true;
      validationErrors.value = Object.freeze(getReportingValidationErrors(formValues.value));
    }
    if (prototypeScene.value === 'manual-complete') {
      validationActive.value = true;
      formValues.value = createFormValues(completedFixture);
      validationErrors.value = Object.freeze({});
    }
    if (prototypeScene.value === 'ocr-filled') {
      validationActive.value = true;
      formValues.value = createFormValues(ocrBackfilledFixture);
      validationErrors.value = Object.freeze({});
    }
  });
</script>

<style lang="scss" scoped>
  .reporting-form-page {
    min-height: 1936rpx;
    box-sizing: border-box;
    background: #f8f9fc;
    color: #10233f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .reporting-form-header {
    position: relative;
    display: flex;
    height: 118rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e3e7ed;
    background: #fff;
  }

  .reporting-form-header__back {
    position: absolute;
    left: 24rpx;
    display: flex;
    width: 58rpx;
    height: 64rpx;
    align-items: center;
  }

  .reporting-form-header__back:focus-visible,
  .reporting-form-upload:focus-visible,
  .reporting-form-example:focus-visible {
    outline: 3rpx solid rgba(45, 111, 241, 0.55);
    outline-offset: 3rpx;
  }

  .reporting-form-header__copy {
    display: flex;
    flex-direction: column;
    align-items: center;
    transform: translate(-34rpx, 2rpx);
  }

  .reporting-form-header__title {
    font-size: 31rpx;
    font-weight: 600;
    letter-spacing: 1rpx;
    line-height: 46rpx;
  }

  .reporting-form-header__subtitle {
    color: #858d99;
    font-size: 19rpx;
    line-height: 28rpx;
  }

  .reporting-form-header__tag {
    position: absolute;
    right: 23rpx;
    display: flex;
    height: 38rpx;
    align-items: center;
    padding: 0 16rpx;
    border: 2rpx solid #f2d9c7;
    border-radius: 22rpx;
    background: #fff8f2;
    color: #c67849;
    font-size: 20rpx;
    font-weight: 600;
  }

  .reporting-form-header__tag--completed {
    border-color: #cce6dd;
    background: #f2faf7;
    color: #4e9e88;
  }

  .reporting-form-content {
    padding: 28rpx 23rpx 26rpx;
  }

  .reporting-form-live-error {
    display: flex;
    min-height: 58rpx;
    box-sizing: border-box;
    align-items: center;
    gap: 10rpx;
    margin-bottom: 16rpx;
    padding: 10rpx 16rpx;
    border: 2rpx solid #f1d6a5;
    border-radius: 12rpx;
    background: #fff9ed;
    color: #9a6418;
    font-size: 18rpx;
    line-height: 26rpx;
  }

  .reporting-task-summary,
  .reporting-form-card {
    box-sizing: border-box;
    border: 2rpx solid #dce3eb;
    border-radius: 22rpx;
    background: #fff;
    box-shadow: 0 5rpx 15rpx rgba(36, 64, 97, 0.025);
  }

  .reporting-task-summary {
    height: 218rpx;
    padding: 22rpx 22rpx 18rpx;
  }

  .reporting-task-summary__row {
    display: flex;
    height: 61rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: space-between;
    border-bottom: 2rpx solid #e0e5eb;
  }

  .reporting-task-summary__label {
    color: #7d8592;
    font-size: 18rpx;
  }

  .reporting-task-summary__value {
    color: #12233d;
    font-size: 18rpx;
    font-weight: 600;
  }

  .reporting-task-summary__deadline {
    display: flex;
    height: 54rpx;
    align-items: center;
    gap: 8rpx;
    color: #e86d3d;
    font-size: 17rpx;
    transform: translateY(3rpx);
  }

  .reporting-form-card {
    margin-top: 24rpx;
    padding: 36rpx 24rpx 24rpx;
  }

  .reporting-form-data-card {
    height: 733rpx;
    margin-top: 20rpx;
  }

  .reporting-form-page--completed .reporting-form-data-card {
    transform: translateY(-2rpx);
  }

  .reporting-form-data-card--validation {
    height: 840rpx;
    padding-top: 34rpx;
  }

  .reporting-form-data-card .reporting-form-section-title {
    transform: translateY(3rpx);
  }

  .reporting-form-section-title {
    display: flex;
    height: 62rpx;
    align-items: flex-start;
    gap: 16rpx;
    border-bottom: 2rpx solid #e0e5eb;
    font-size: 30rpx;
    font-weight: 600;
    line-height: 36rpx;
  }

  .reporting-form-section-title__bar {
    width: 6rpx;
    height: 36rpx;
    border-radius: 4rpx;
    background: #2d6ff1;
  }

  .reporting-form-field {
    padding-top: 18rpx;
  }

  .reporting-form-field__label {
    display: flex;
    height: 28rpx;
    align-items: center;
    color: #59677b;
    font-size: 18rpx;
    gap: 5rpx;
  }

  .reporting-form-field__required {
    color: #ea6d47;
  }

  .reporting-form-control {
    display: flex;
    height: 75rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: space-between;
    margin-top: 9rpx;
    padding: 0 23rpx;
    border: 2rpx solid #dce3eb;
    border-radius: 13rpx;
    background: #fafbfd;
    color: #10233f;
    font-size: 20rpx;
  }

  .reporting-form-input {
    width: auto;
    height: 70rpx;
    flex: 1;
    color: #10233f;
    font-size: 21rpx;
    line-height: 70rpx;
  }

  .reporting-form-control__suffix {
    white-space: nowrap;
  }

  .reporting-form-control__suffix,
  .reporting-form-control .is-placeholder,
  :deep(.reporting-form-placeholder) {
    color: #848b96;
    font-size: 21rpx;
  }

  .reporting-form-control--picker,
  .reporting-form-control--picker .is-placeholder {
    font-size: 19rpx;
  }

  .reporting-form-control--invalid {
    height: 77rpx;
    margin-right: 0.5rpx;
    margin-left: 0.5rpx;
    border-color: #df5b50;
    background: #fef9f6;
  }

  .reporting-form-page--validation
    .reporting-form-field--currentValue
    .reporting-form-control--invalid {
    transform: translateY(1rpx);
  }

  .reporting-form-field--yearOnYear .reporting-form-control {
    transform: translate(1rpx, 2rpx);
  }

  .reporting-form-field-error {
    display: flex;
    height: 22rpx;
    align-items: center;
    gap: 8rpx;
    margin-top: 12rpx;
    color: #db594c;
    font-size: 14rpx;
    line-height: 25rpx;
  }

  .reporting-form-field-error :deep(.uni-icons) {
    transform: translateX(-1rpx);
  }

  .reporting-form-field-separator {
    height: 2rpx;
    margin-top: 20rpx;
    background: #e0e5eb;
  }

  .reporting-form-note-card {
    height: 541rpx;
    margin-top: 22rpx;
  }

  .reporting-form-page--validation .reporting-form-note-card {
    margin-top: 24rpx;
  }

  .reporting-form-page--live .reporting-form-note-card {
    height: auto;
    min-height: 541rpx;
  }

  .reporting-form-note {
    padding-top: 7rpx;
  }

  .reporting-form-note-card .reporting-form-section-title {
    height: 42rpx;
    border-bottom: 0;
  }

  .reporting-form-note__label {
    color: #59677b;
    font-size: 17rpx;
    transform: translate(1rpx, -1rpx);
  }

  .reporting-form-textarea {
    width: 100%;
    height: 183rpx;
    box-sizing: border-box;
    margin-top: 7rpx;
    padding: 19rpx 20rpx 22rpx;
    border: 2rpx solid #dce3eb;
    border-radius: 13rpx;
    background: #fafbfd;
    color: #10233f;
    font-size: 17rpx;
    line-height: 31rpx;
    transform: translateY(-1rpx);
  }

  .reporting-form-upload {
    display: flex;
    height: 175rpx;
    box-sizing: border-box;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-top: 25rpx;
    border: 2rpx dashed #cad5e3;
    border-radius: 13rpx;
    background: #fafbfd;
    transform: translate(2rpx, -2rpx);
  }

  .reporting-form-attachment-list {
    display: flex;
    flex-direction: column;
    gap: 12rpx;
    margin-top: 18rpx;
  }

  .reporting-form-attachment {
    display: flex;
    min-height: 70rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: space-between;
    padding: 12rpx 16rpx;
    border: 2rpx solid #dce8fb;
    border-radius: 12rpx;
    background: #f6f9ff;
  }

  .reporting-form-attachment__copy {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 12rpx;
  }

  .reporting-form-attachment__copy > view {
    display: flex;
    min-width: 0;
    flex-direction: column;
  }

  .reporting-form-attachment__name {
    overflow: hidden;
    color: #10233f;
    font-size: 18rpx;
    line-height: 28rpx;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .reporting-form-attachment__meta {
    color: #8290a4;
    font-size: 15rpx;
    line-height: 24rpx;
  }

  .reporting-form-attachment__remove {
    flex: 0 0 auto;
    margin-left: 16rpx;
    color: #d45d4e;
    font-size: 16rpx;
  }

  .reporting-form-upload__title {
    margin-top: 5rpx;
    color: #10233f;
    font-size: 17rpx;
    font-weight: 600;
  }

  .reporting-form-upload__icon {
    display: flex;
    width: 38rpx;
    height: 38rpx;
    align-items: center;
    justify-content: center;
    border-radius: 4rpx;
    background: #eef2ff;
  }

  .reporting-form-upload__hint {
    margin-top: 5rpx;
    color: #8c929c;
    font-size: 13rpx;
  }

  .reporting-form-validation-status {
    display: flex;
    height: 70rpx;
    box-sizing: border-box;
    align-items: center;
    gap: 14rpx;
    margin-top: 24rpx;
    padding: 0 22rpx;
    border: 2rpx solid #cee7de;
    border-radius: 13rpx;
    background: #effaf6;
    color: #55a690;
    font-size: 17rpx;
  }

  .reporting-form-page--completed .reporting-form-validation-status {
    margin-top: 27rpx;
  }

  .reporting-form-validation-status__icon {
    display: flex;
    width: 30rpx;
    height: 30rpx;
    flex: 0 0 30rpx;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #55b39d;
  }

  .reporting-form-actions {
    display: grid;
    height: 73rpx;
    grid-template-columns: 240rpx 1fr;
    gap: 15rpx;
    margin-top: 26rpx;
    transform: translate(1rpx, -1rpx);
  }

  .reporting-form-page--completed .reporting-form-actions {
    margin-top: 24rpx;
  }

  .reporting-form-action,
  .reporting-form-submit {
    display: flex;
    height: 100%;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    margin: 0;
    padding: 0;
    border-radius: 12rpx;
    background: #fff;
    font-size: 19rpx;
    line-height: 1;
  }

  .reporting-form-action--draft {
    border: 2rpx solid #cbd5e0;
    color: #56647a;
  }

  .reporting-form-action--camera {
    gap: 10rpx;
    border: 2rpx solid #e4b081;
    color: #df7740;
  }

  .reporting-form-submit {
    height: 80rpx;
    gap: 0;
    margin-top: 23rpx;
    border: 0;
    background: #eb7239;
    box-shadow: 0 10rpx 22rpx rgba(235, 114, 57, 0.22);
    color: #fff;
    font-size: 25rpx;
    font-weight: 600;
  }

  .reporting-form-submit :deep(.uni-icons:last-child) {
    margin-left: -17rpx;
  }

  .reporting-form-example {
    display: flex;
    height: 68rpx;
    align-items: center;
    justify-content: center;
    margin: 18rpx 0 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: #1d63e9;
    font-size: 20rpx;
    line-height: 68rpx;
    transform: translate(2rpx, 2rpx);
  }
</style>
<style lang="scss" scoped src="./reporting-form-ocr.scss"></style>
