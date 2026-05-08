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
  
  // 监控会话ID（每次初始化生成唯一ID）
  let sessionId = ''
  
  // 监控开始时间
  let monitorStartTime = 0
  let snapshotTimer: number | null = null
  let screenSnapshotVideo: HTMLVideoElement | null = null
  let cameraSnapshotVideo: HTMLVideoElement | null = null

  const minSnapshotInterval = 80 * 1000
  const maxSnapshotInterval = 120 * 1000

  const getViolationNotice = (count: number) => {
    if (count >= 6) return `已记录 ${count} 次异常行为，系统将标记为高风险，请立即回到考试页面并保持规范作答。`
    if (count >= 3) return `已记录 ${count} 次异常行为，请注意：多次切屏或离开考试窗口会被重点复查。`
    return `已记录 ${count} 次异常行为，请勿切屏或离开考试窗口。`
  }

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
   * 上传随机截图
   */
  const uploadSnapshot = async (blob: Blob, type: 'screen' | 'camera') => {
    try {
      const formData = new FormData()
      formData.append('exam_id', examId)
      formData.append('type', type)
      formData.append('session_id', sessionId)
      formData.append('snapshot', blob, `${type}.jpg`)

      await fetch('/api/monitor/upload-snapshot', {
        method: 'POST',
        headers: { Authorization: `Bearer ${userStore.token}` },
        body: formData,
      })
    } catch (err) {
      console.warn(`[Proctor] Failed to upload ${type} snapshot:`, err)
    }
  }

  const createSnapshotVideo = async (stream: MediaStream): Promise<HTMLVideoElement> => {
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.srcObject = stream
    await video.play()
    return video
  }

  const captureSnapshot = async (
    video: HTMLVideoElement | null,
    type: 'screen' | 'camera',
  ) => {
    if (!video || !video.videoWidth || !video.videoHeight) return

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', 0.78)
    })
    if (blob && blob.size > 0) {
      await uploadSnapshot(blob, type)
    }
  }

  const getRandomSnapshotDelay = () => {
    return Math.floor(
      minSnapshotInterval + Math.random() * (maxSnapshotInterval - minSnapshotInterval),
    )
  }

  const scheduleNextSnapshot = () => {
    if (!isInitialized.value) return

    snapshotTimer = window.setTimeout(async () => {
      await Promise.all([
        captureSnapshot(screenSnapshotVideo, 'screen'),
        captureSnapshot(cameraSnapshotVideo, 'camera'),
      ])
      scheduleNextSnapshot()
    }, getRandomSnapshotDelay())
  }

  const stopSnapshotLoop = () => {
    if (snapshotTimer !== null) {
      window.clearTimeout(snapshotTimer)
      snapshotTimer = null
    }
    screenSnapshotVideo = null
    cameraSnapshotVideo = null
  }

  /**
   * 记录监控事件（包括违规、中断、恢复等）
   */
  const logEvent = async (eventType: string, metadata: any = {}) => {
    // 只有违规事件才增加计数
    if (['screen_switch', 'window_blur', 'permission_revoked'].includes(eventType)) {
      violationCount.value++
    }
    
    try {
      await fetch('/api/monitor/log-event', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${userStore.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          exam_id: examId,
          session_id: sessionId,
          event_type: eventType,
          timestamp: Date.now(),
          metadata: metadata,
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
        message: `检测到切屏行为，${getViolationNotice(violationCount.value)}`,
        duration: 5000,
        showClose: true,
      })
    }
  }

  const handleWindowBlur = () => {
    logEvent('window_blur')
    ElMessage.warning({
      message: `检测到窗口失去焦点，${getViolationNotice(violationCount.value)}`,
      duration: 5000,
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
    let retryCount = 0
    const maxRetries = 3
    
    while (retryCount < maxRetries) {
      try {
        // 请求屏幕共享 - 强制要求选择整个屏幕
        console.log('[Proctor] Requesting screen share (attempt', retryCount + 1, ')...')
        screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: {
            displaySurface: 'monitor', // 提示浏览器优先显示"整个屏幕"选项
          } as any, // TypeScript类型定义可能不完整，使用any
          audio: false,
          preferCurrentTab: false, // Chrome 94+，不默认选中当前标签页
        } as any)
        
        // 检测用户实际选择的类型
        const videoTrack = screenStream.getVideoTracks()[0]
        const settings = videoTrack.getSettings()
        console.log('[Proctor] Screen share settings:', settings)
        
        // 如果用户选择的不是整个屏幕，拒绝并要求重新选择
        if (settings.displaySurface && settings.displaySurface !== 'monitor') {
          console.warn('[Proctor] User selected', settings.displaySurface, 'instead of monitor')
          screenStream.getTracks().forEach(t => t.stop())
          screenStream = null
          
          retryCount++
          if (retryCount >= maxRetries) {
            throw new Error('为确保监控有效性，必须选择"整个屏幕"进行共享，不允许仅共享窗口或标签页。')
          }
          
          // 提示用户重新选择
          await ElMessageBox.alert(
            `检测到您选择了"${settings.displaySurface === 'window' ? '窗口' : '浏览器标签页'}"而非整个屏幕。\n\n为确保考试监控的完整性，必须共享整个屏幕。\n请在下次选择时点击"整个屏幕"选项。`,
            '请选择整个屏幕',
            {
              confirmButtonText: '重新选择',
              type: 'warning',
            },
          )
          continue // 重新请求
        }
        
        console.log('[Proctor] Screen share granted - full monitor')
        break // 选择正确，跳出循环
        
      } catch (err: any) {
        if (err.name === 'NotAllowedError' || err.name === 'AbortError') {
          // 用户取消了选择
          console.error('[Proctor] Screen share denied or cancelled')
          throw new Error('必须授权屏幕共享才能进入考试')
        } else if (err.message && err.message.includes('整个屏幕')) {
          // 我们抛出的自定义错误（达到重试上限）
          throw err
        } else {
          // 其他错误
          console.error('[Proctor] Screen share error:', err)
          throw err
        }
      }
    }
    
    // 请求摄像头
    try {
      console.log('[Proctor] Requesting camera...')
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      })
      console.log('[Proctor] Camera granted')
    } catch (err) {
      console.error('[Proctor] Camera permission denied:', err)
      
      // 清理已获得的屏幕流
      if (screenStream) {
        screenStream.getTracks().forEach(t => t.stop())
        screenStream = null
      }
      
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

    // 3. 生成会话ID
    sessionId = `${examId}_${userStore.user?.id}_${Date.now()}`

    // 4. 启动录制
    console.log('[Proctor] Starting recorders...')
    screenRecorder = startRecorder(screenStream, 'screen')
    cameraRecorder = startRecorder(cameraStream, 'camera')

    // 5. 记录监控开始
    monitorStartTime = Date.now()
    await logEvent('monitor_start', {
      session_id: sessionId,
      start_time: monitorStartTime,
    })

    try {
      screenSnapshotVideo = await createSnapshotVideo(screenStream)
      cameraSnapshotVideo = await createSnapshotVideo(cameraStream)
    } catch (err) {
      console.warn('[Proctor] Snapshot preview initialization failed:', err)
    }
    
    // 6. 绑定防作弊监听
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handleWindowBlur)
    
    // 7. 监听页面卸载（记录中断）
    const handleBeforeUnload = () => {
      // 使用 sendBeacon 确保请求在页面卸载时仍能发送
      const eventData = {
        exam_id: examId,
        session_id: sessionId,
        event_type: 'monitor_interrupt',
        timestamp: Date.now(),
        metadata: {
          reason: 'page_unload',
          duration: Date.now() - monitorStartTime,
        },
      }
      
      navigator.sendBeacon(
        '/api/monitor/log-event',
        JSON.stringify(eventData)
      )
    }
    window.addEventListener('beforeunload', handleBeforeUnload)

    isInitialized.value = true
    scheduleNextSnapshot()
    console.log('[Proctor] Monitoring initialized successfully, session:', sessionId)
    return true
  }

  /**
   * 停止监控（交卷时调用）
   */
  const stopProctoring = async () => {
    // 记录监控正常结束
    const duration = Date.now() - monitorStartTime
    await logEvent('monitor_stop', {
      reason: 'normal_finish',
      duration: duration,
    })
    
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
    stopSnapshotLoop()

    // 通知后端录制完成
    try {
      await fetch('/api/monitor/finish', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${userStore.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          exam_id: examId,
          session_id: sessionId,
          duration: duration,
        }),
      })
    } catch (err) {
      console.warn('[Proctor] Failed to notify finish:', err)
    }

    isInitialized.value = false
    console.log('[Proctor] Monitoring stopped, total duration:', duration, 'ms')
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
