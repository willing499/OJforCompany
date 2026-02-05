import { getContestStatus, type Contest } from '@/api/contests'

export const getDisplayStatusText = (contest: Contest, useTimeFallback = false) => {
  if (contest.role !== 'public' && contest.userStatus === 'submitted') {
    return '已交卷'
  }
  const status = contest.status || (useTimeFallback ? getContestStatus(contest.startTime, contest.endTime) : '')
  switch (status) {
    case 'running':
      return '进行中'
    case 'not_started':
      return '即将开始'
    default:
      return '已结束'
  }
}

export const getDisplayStatusClass = (contest: Contest, useTimeFallback = false) => {
  if (contest.role !== 'public' && contest.userStatus === 'submitted') {
    return 'status-submitted'
  }
  const status = contest.status || (useTimeFallback ? getContestStatus(contest.startTime, contest.endTime) : '')
  switch (status) {
    case 'running':
      return 'status-ongoing'
    case 'not_started':
      return 'status-upcoming'
    default:
      return 'status-ended'
  }
}
