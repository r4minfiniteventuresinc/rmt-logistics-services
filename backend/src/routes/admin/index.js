// Everything under /api/admin needs a valid login.
import { Router } from 'express'
import { requireAdmin } from '../../middleware/auth.js'
import jobs from './jobs.js'
import applications from './applications.js'
import messages from './messages.js'
import news from './news.js'
import stats from './stats.js'

const router = Router()
router.use(requireAdmin)

router.use('/stats', stats)
router.use('/jobs', jobs)
router.use('/applications', applications)
router.use('/messages', messages)
router.use('/news', news)

export default router
