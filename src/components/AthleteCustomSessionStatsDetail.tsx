import type { TrainingSession } from '../types'
import { CustomSessionStatsReport } from './CustomSessionStatsReport'

type Props = {
  session: TrainingSession
  athleteId: string
}

export function AthleteCustomSessionStatsDetail({ session, athleteId }: Props) {
  return <CustomSessionStatsReport session={session} athleteId={athleteId} />
}
