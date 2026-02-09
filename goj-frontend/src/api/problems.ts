import request from './config'
import type { ApiResponse } from '@/types/user'

export interface Problem {
  id: number
  title: string
  difficulty: 1 | 2 | 3 | 4 | 5
  acceptedCount: number
  submissionCount: number
  source: string
  role: 'user' | 'admin'
  questionType?: 'PROGRAM' | 'CHOICE' | 'BLANK'
}

export interface ProblemListParams {
  page: number
  pageSize: number
  difficulty?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  questionType?: string
}

export interface ProblemListResponse {
  problems: Problem[]
  total: number
}

export interface ExamQuestionData {
  title: string
  content: string
  questionType: 'CHOICE' | 'BLANK'
  score: number
  // 选择题字段
  choiceType?: 'SINGLE' | 'MULTIPLE'
  options?: Record<string, string>
  correctAnswer?: string
  // 填空题字段
  correctAnswers?: string[]
  caseSensitive?: boolean
  blankCount?: number
}

export const problemsApi = {
  getProblems: (params: ProblemListParams): Promise<ApiResponse<ProblemListResponse>> =>
    request.get('/problems', { params }),
  
  createExamQuestion: (data: ExamQuestionData): Promise<ApiResponse<any>> =>
    request.post('/problems/exam/add', data),
  
  updateExamQuestion: (id: string, data: ExamQuestionData): Promise<ApiResponse<any>> =>
    request.put(`/problems/exam/${id}`, data),
}
