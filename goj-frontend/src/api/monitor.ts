import request from './config'
import type { ApiResponse } from '@/types/user'

export interface MonitorSession {
  id: number
  examId: string
  userId: number
  sessionId: string
  startTime: number
  endTime: number
  duration: number
  endReason: string
  violationCount: number
  metadata: any
}

export interface MonitorEvent {
  id: number
  examId: string
  userId: number
  sessionId: string
  eventType: string
  timestamp: number
  metadata: string
}

export interface MonitorRecord {
  id: number
  examId: string
  userId: number
  resourceType: number
  filePath: string
  storageType: number
  status: number
  createdAt: string
  updatedAt: string
}

export interface MonitorSnapshot {
  path: string
  type: 'screen' | 'camera'
  timestamp: number
  size: number
  url: string
}

export interface UserMonitorDetail {
  sessions: MonitorSession[]
  events: MonitorEvent[]
  records: MonitorRecord[]
  snapshots: MonitorSnapshot[]
  totalDuration: number
  totalViolations: number
  interruptCount: number
  sessionCount: number
}

export interface UserMonitorSummary {
  userId: number
  username: string
  sessionCount: number
  totalDuration: number
  violationCount: number
  interruptCount: number
  hasScreenRecord: boolean
  hasCameraRecord: boolean
}

export const monitorApi = {
  // 获取考试监控汇总
  getExamSummary: (examId: string): Promise<ApiResponse<UserMonitorSummary[]>> =>
    request.get(`/monitor/summary/${examId}`),
  
  // 获取用户监控详情
  getUserDetail: (examId: string, userId: number): Promise<ApiResponse<UserMonitorDetail>> =>
    request.get(`/monitor/review/${examId}/${userId}`),
}
