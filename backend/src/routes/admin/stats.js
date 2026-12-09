// Numbers for the admin dashboard. One request returns everything the dashboard shows.
import { Router } from 'express'
import { Application, APPLICATION_STATUSES, Job, Message } from '../../models/index.js'
import { config } from '../../config.js'
import { lastDays, startOfDay } from '../../lib/dates.js'

const router = Router()
const TREND_DAYS = 30

router.get('/', async (_req, res) => {
  const now = Date.now()
  const today = startOfDay(0, now)
  const weekStart = startOfDay(6, now) // last 7 days, including today
  const prevWeekStart = startOfDay(13, now) // the 7 days before that
  const trendStart = startOfDay(TREND_DAYS - 1, now)

  const [
    total,
    todayCount,
    thisWeek,
    prevWeek,
    byStatusRaw,
    byJob,
    byLocation,
    dailyRaw,
    openJobs,
    closedJobs,
    messagesTotal,
    messagesWeek,
  ] = await Promise.all([
    Application.countDocuments(),
    Application.countDocuments({ createdAt: { $gte: today } }),
    Application.countDocuments({ createdAt: { $gte: weekStart } }),
    Application.countDocuments({ createdAt: { $gte: prevWeekStart, $lt: weekStart } }),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.aggregate([
      { $group: { _id: '$job', title: { $last: '$jobTitle' }, count: { $sum: 1 } } },
      { $sort: { count: -1, title: 1 } },
      { $limit: 10 },
    ]),
    Application.aggregate([
      { $group: { _id: { $ifNull: ['$location', null] }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    Application.aggregate([
      { $match: { createdAt: { $gte: trendStart } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: config.timezone } },
          count: { $sum: 1 },
        },
      },
    ]),
    Job.countDocuments({ isOpen: true }),
    Job.countDocuments({ isOpen: false }),
    Message.countDocuments(),
    Message.countDocuments({ createdAt: { $gte: weekStart } }),
  ])

  // Fill in every status and every day, so the dashboard never has gaps.
  const statusCounts = Object.fromEntries(byStatusRaw.map((s) => [s._id, s.count]))
  const dailyCounts = Object.fromEntries(dailyRaw.map((d) => [d._id, d.count]))

  res.json({
    generatedAt: new Date(now).toISOString(),
    timezone: config.timezone,
    applications: {
      total,
      today: todayCount,
      last7Days: thisWeek,
      previous7Days: prevWeek,
      byStatus: APPLICATION_STATUSES.map((status) => ({ status, count: statusCounts[status] || 0 })),
      byJob: byJob.map((j) => ({
        jobId: j._id ? String(j._id) : null,
        title: j._id ? j.title || 'Deleted job' : 'General application',
        count: j.count,
      })),
      byLocation: byLocation.map((l) => ({ location: l._id || 'Not specified', count: l.count })),
      daily: lastDays(TREND_DAYS, now).map((date) => ({ date, count: dailyCounts[date] || 0 })),
    },
    jobs: { open: openJobs, closed: closedJobs },
    messages: { total: messagesTotal, last7Days: messagesWeek },
  })
})

export default router
