const captureFixture = Object.freeze({
  title: '拍照智能填报',
  guide: '请将统计报表完整置于框内',
  aiHint: 'AI将识别指标名称、数值、同比和统计周期',
  privacyHint: '图片仅用于本次数据识别，不会用于模型训练',
  flashEnabled: false,
  automaticCapture: true,
});

export const createOcrCaptureFixture = () => Object.freeze({ ...captureFixture });

export const toggleOcrFlash = (fixture) =>
  Object.freeze({
    ...fixture,
    flashEnabled: !fixture.flashEnabled,
  });

export const toggleAutomaticCapture = (fixture) =>
  Object.freeze({
    ...fixture,
    automaticCapture: !fixture.automaticCapture,
  });
