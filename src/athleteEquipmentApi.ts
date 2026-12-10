import { getSupabase } from './lib/supabase'
import { normalizeAthleteBoard } from './materialUtils'
import { isPsychologySurveyScores } from './psychologySurvey'
import type {
  AthleteBoard,
  AthleteFin,
  EquipmentEvaluation,
  EquipmentType,
  MentalState,
  PsychologySurveyScores,
  SessionAthleteFeedback,
} from './types'

type BoardRow = {
  id: string
  athlete_id: string
  name: string
  length_cm: number | null
  length_feet: number | null
  length_inches: number | null
  width_inches: number | null
  thickness_inches: number | null
  volume_liters: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

type FinRow = {
  id: string
  athlete_id: string
  name: string
  size: string | null
  template: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

type EvaluationRow = {
  id: string
  coach_id: string
  athlete_id: string
  board_id?: string | null
  fin_id?: string | null
  /** Legacy single-item columns (pre combo migration). */
  equipment_type?: EquipmentType | null
  equipment_id?: string | null
  speed: number
  control: number
  release: number
  notes: string | null
  created_at: string
}

type FeedbackRow = {
  id: string
  session_id: string
  athlete_id: string
  coach_id: string
  board_id: string | null
  fin_id: string | null
  mental_state: MentalState | null
  psychology_scores: PsychologySurveyScores | null
  written_note: string | null
  submitted_at: string
}

function mapBoard(row: BoardRow): AthleteBoard {
  return normalizeAthleteBoard({
    id: row.id,
    athleteId: row.athlete_id,
    name: row.name,
    lengthFeet: row.length_feet,
    lengthInches: row.length_inches,
    lengthCm: row.length_cm,
    widthInches: row.width_inches,
    thicknessInches: row.thickness_inches,
    volumeLiters: row.volume_liters,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  })
}

function mapFin(row: FinRow): AthleteFin {
  return {
    id: row.id,
    athleteId: row.athlete_id,
    name: row.name,
    size: row.size,
    template: row.template,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function mapEvaluation(row: EvaluationRow): EquipmentEvaluation {
  let boardId = row.board_id ?? null
  let finId = row.fin_id ?? null
  if (!boardId && !finId && row.equipment_id) {
    if (row.equipment_type === 'fin') finId = row.equipment_id
    else boardId = row.equipment_id
  }
  return {
    id: row.id,
    coachId: row.coach_id,
    athleteId: row.athlete_id,
    boardId,
    finId,
    speed: row.speed,
    control: row.control,
    release: row.release,
    notes: row.notes,
    createdAt: row.created_at,
  }
}

function mapFeedback(row: FeedbackRow): SessionAthleteFeedback {
  const psychologyScores = isPsychologySurveyScores(row.psychology_scores)
    ? row.psychology_scores
    : null

  return {
    id: row.id,
    sessionId: row.session_id,
    athleteId: row.athlete_id,
    coachId: row.coach_id,
    boardId: row.board_id,
    finId: row.fin_id,
    mentalState: row.mental_state,
    psychologyScores,
    writtenNote: row.written_note,
    submittedAt: row.submitted_at,
  }
}

export async function cloudFetchAthleteBoards(athleteId: string): Promise<AthleteBoard[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('athlete_boards')
    .select('*')
    .eq('athlete_id', athleteId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data as BoardRow[]).map(mapBoard)
}

export async function cloudFetchAthleteFins(athleteId: string): Promise<AthleteFin[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('athlete_fins')
    .select('*')
    .eq('athlete_id', athleteId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data as FinRow[]).map(mapFin)
}

export async function cloudFetchEquipmentEvaluations(athleteId: string): Promise<EquipmentEvaluation[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('equipment_evaluations')
    .select('*')
    .eq('athlete_id', athleteId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data as EvaluationRow[]).map(mapEvaluation)
}

export async function cloudFetchSessionFeedback(athleteId: string): Promise<SessionAthleteFeedback[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('session_athlete_feedback')
    .select('*')
    .eq('athlete_id', athleteId)
    .order('submitted_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data as FeedbackRow[]).map(mapFeedback)
}

export async function cloudUpsertAthleteBoard(
  athleteId: string,
  board: Omit<AthleteBoard, 'athleteId' | 'createdAt' | 'updatedAt'> & { id?: string },
): Promise<AthleteBoard> {
  const supabase = getSupabase()
  const now = new Date().toISOString()
  const payload = {
    ...(board.id ? { id: board.id } : {}),
    athlete_id: athleteId,
    name: board.name.trim(),
    length_feet: board.lengthFeet,
    length_inches: board.lengthInches,
    length_cm: null,
    width_inches: board.widthInches,
    thickness_inches: board.thicknessInches,
    volume_liters: board.volumeLiters,
    notes: board.notes?.trim() || null,
    updated_at: now,
  }
  const { data, error } = await supabase.from('athlete_boards').upsert(payload).select('*').single()
  if (error) throw new Error(error.message)
  return mapBoard(data as BoardRow)
}

export async function cloudDeleteAthleteBoard(boardId: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('athlete_boards').delete().eq('id', boardId)
  if (error) throw new Error(error.message)
}

export async function cloudUpsertAthleteFin(
  athleteId: string,
  fin: Omit<AthleteFin, 'athleteId' | 'createdAt' | 'updatedAt'> & { id?: string },
): Promise<AthleteFin> {
  const supabase = getSupabase()
  const now = new Date().toISOString()
  const payload = {
    ...(fin.id ? { id: fin.id } : {}),
    athlete_id: athleteId,
    name: fin.name.trim(),
    size: fin.size?.trim() || null,
    template: fin.template?.trim() || null,
    notes: fin.notes?.trim() || null,
    updated_at: now,
  }
  const { data, error } = await supabase.from('athlete_fins').upsert(payload).select('*').single()
  if (error) throw new Error(error.message)
  return mapFin(data as FinRow)
}

export async function cloudDeleteAthleteFin(finId: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('athlete_fins').delete().eq('id', finId)
  if (error) throw new Error(error.message)
}

export async function cloudSaveEquipmentEvaluation(
  coachId: string,
  athleteId: string,
  evaluation: {
    boardId: string
    finId: string
    speed: number
    control: number
    release: number
    notes: string | null
  },
): Promise<EquipmentEvaluation> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('equipment_evaluations')
    .insert({
      coach_id: coachId,
      athlete_id: athleteId,
      board_id: evaluation.boardId,
      fin_id: evaluation.finId,
      equipment_type: null,
      equipment_id: null,
      speed: evaluation.speed,
      control: evaluation.control,
      release: evaluation.release,
      notes: evaluation.notes?.trim() || null,
    })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return mapEvaluation(data as EvaluationRow)
}

export async function cloudSubmitSessionFeedback(input: {
  sessionId: string
  athleteId: string
  coachId: string
  psychologyScores: PsychologySurveyScores
  writtenNote: string | null
}): Promise<SessionAthleteFeedback> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('session_athlete_feedback')
    .upsert(
      {
        session_id: input.sessionId,
        athlete_id: input.athleteId,
        coach_id: input.coachId,
        board_id: null,
        fin_id: null,
        mental_state: 'neutral',
        psychology_scores: input.psychologyScores,
        written_note: input.writtenNote?.trim() || null,
        submitted_at: new Date().toISOString(),
      },
      { onConflict: 'session_id,athlete_id' },
    )
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return mapFeedback(data as FeedbackRow)
}

export async function cloudLoadAthleteEquipmentBundle(athleteId: string) {
  const [boards, fins, evaluations, sessionFeedback] = await Promise.all([
    cloudFetchAthleteBoards(athleteId),
    cloudFetchAthleteFins(athleteId),
    cloudFetchEquipmentEvaluations(athleteId),
    cloudFetchSessionFeedback(athleteId),
  ])
  return { boards, fins, evaluations, sessionFeedback }
}
