import { ref, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'

/**
 * 考试监控 Composable
 * 封装屏幕录制、摄像头录制、防作弊检测
 */
export function useProctoring(examId: string) {
  const userStore = useUserStore()
  const isMonitorEnabled = ref(false)
  const isInitialized = ref(false)
  const permissionDenied = ref(false)

  // MediaRecorder 实例
  let screenRecorder: MediaRecorder | null = null
  let cameraRecorder: MediaRecorder | null = null

  // MediaStream 实例（用于清理）
  let screenStream: MediaStream | null = null
  let cameraStream: MediaStream | null = null

  // 违规计数
  const violationCount = ref(0)

  /**
   * 检查考试是否开启监控
   */
  const checkMonitorStatus = async (): Promise<boolean> => {
    try {
      console.log('[Proctor] Checking monitor status for exam:', examId)
      const response = await fetch(`/api/monitor/status/${examId}`, {
        headers: { Authorization: `Bearer ${userStore.token}` },
      })
      console.log('[Proctor] Monitor status response:', response.ok, response.status)
      if (!response.ok) return false
      const data = await response.json()
      console.log('[Proctor] Monitor status data:', data)
      isMonitorEnabled.value = data.data?.enableMonitor ?? false
      console.log('[Proctor] isMonitorEnabled set to:', isMonitorEnabled.value)
      return isMonitorEnabled.value
    } catch (err) {
      console.error('[Proctor] Error checking monitor status:', err)
      return false
    }
  }

  /**
   * 上传视频分片
   */
  const uploadChunk = async (blob: Blob, type: 'screen' | 'camera') => {
    try {
      const formData = new FormData()
      formData.append('exam_id', examId)
      formData.append('type', type)
      formData.append('chunk', blob, `${type}.webm`)

      await fetch('/api/monitor/upload-chunk', {
        method: 'POST',
        headers: { Authorization: `Bearer ${userStore.token}` },
        body: formData,
      })
    } catch (err) {
      console.warn(`[Proctor] Failed to upload ${type} chunk:`, err)
    }
  }

  /**
   * 记录违规事件
   */
  const logEvent = async (eventType: string) => {
    violationCount.value++
    try {
      await fetch('/api/monitor/log-event', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${userStore.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          exam_id: examId,
          event_type: eventType,
          timestamp: Date.now(),
        }),
      })
    } catch (err) {
      console.warn('[Proctor] Failed to log event:', err)
    }
  }

  /**
   * 启动 MediaRecorder（屏幕或摄像头）
   */
  const startRecorder = (stream: MediaStream, type: 'screen' | 'camera'): MediaRecorder => {
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm'

    const recorder = new MediaRecorder(stream, { mimeType })

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        uploadChunk(event.data, type)
      }
    }

    recorder.onerror = () => {
      console.error(`[Proctor] ${type} recorder error`)
    }

    // 每5秒生成一个分片
    recorder.start(5000)
    return recorder
  }

  /**
   * 防作弊事件监听器
   */
  const handleVisibilityChange = () => {
    if (document.hidden) {
      logEvent('screen_switch')
      ElMessage.warning({
        message: '⚠️ 检测到切屏行为，该行为已被记录！',
        duration: 5000,
        showClose: true,
      })
    }
  }

  const handleWindowBlur = () => {
    logEvent('window_blur')
    ElMessage.warning({
      message: '⚠️ 检测到窗口失去焦点，该行为已被记录！',
      duration: 3000,
      showClose: true,
    })
  }

  /**
   * 初始化监控（核心入口）
   * 返回 true 表示成功，false 表示未开启或已拒绝
   */
  const initProctoring = async (): Promise<boolean> => {
    console.log('[Proctor] initProctoring called for exam:', examId)
    // 1. 检查是否开启监控
    const enabled = await checkMonitorStatus()
    if (!enabled) {
      console.log('[Proctor] Monitor not enabled, skipping')
      return true // 未开启监控，直接放行
    }

    console.log('[Proctor] Monitor enabled, requesting permissions...')
    // 2. 请求权限
    try {
      // 请求屏幕共享
      console.log('[Proctor] Requesting screen share...')
      screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      })
      console.log('[Proctor] Screen share granted')

      // 请求摄像头
      console.log('[Proctor] Requesting camera...')
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      })
      console.log('[Proctor] Camera granted')
    } catch (err) {
      console.error('[Proctor] Permission denied:', err)
      permissionDenied.value = true

      // 弹出不可关闭的提示
      await ElMessageBox.alert(
        '考试监控要求授权屏幕共享和摄像头权限，请刷新页面后重新授权。',
        '权限不足',
        {
          confirmButtonText: '我知道了',
          type: 'error',
          showClose: false,
        },
      )
      return false
    }

    // 3. 启动录制
    console.log('[Proctor] Starting recorders...')
    screenRecorder = startRecorder(screenStream, 'screen')
    cameraRecorder = startRecorder(cameraStream, 'camera')

    // 4. 绑定防作弊监听
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handleWindowBlur)

    isInitialized.value = true
    console.log('[Proctor] Monitoring initialized successfully')
    return true
  }

  /**
   * 停止监控（交卷时调用）
   */
  const stopProctoring = async () => {
    // 停止录制器
    if (screenRecorder && screenRecorder.state !== 'inactive') {
      screenRecorder.stop()
    }
    if (cameraRecorder && cameraRecorder.state !== 'inactive') {
      cameraRecorder.stop()
    }

    // 停止媒体流
    screenStream?.getTracks().forEach((t) => t.stop())
    cameraStream?.getTracks().forEach((t) => t.stop())

    // 移除事件监听
    document.removeEventListener('visibilitychange', handleVisibilityChange)
    window.removeEventListener('blur', handleWindowBlur)

    // 通知后端录制完成
    try {
      await fetch('/api/monitor/finish', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${userStore.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ exam_id: examId }),
      })
    } catch (err) {
      console.warn('[Proctor] Failed to notify finish:', err)
    }

    isInitialized.value = false
    console.log('[Proctor] Monitoring stopped')
  }

  /**
   * 获取摄像头流（用于前端小窗预览）
   */
  const getCameraStream = (): MediaStream | null => cameraStream

  // 组件卸载时自动清理
  onBeforeUnmount(() => {
    if (isInitialized.value) {
      stopProctoring()
    }
  })

  return {
    isMonitorEnabled,
    isInitialized,
    permissionDenied,
    violationCount,
    initProctoring,
    stopProctoring,
    getCameraStream,
  }
}
