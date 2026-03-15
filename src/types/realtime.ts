// New TypeScript types for Supabase-backed realtime features.
// Do NOT modify existing types in src/types/dataTypes.ts or stateTypes.ts.

export type JudgePosition = 'left' | 'center' | 'right'
export type JudgeDecision = 'white' | 'red'
export type LiftType = 'squat' | 'bench' | 'deadlift'
export type MeetStatus = 'setup' | 'active' | 'complete'

export interface RealtimeMeet {
  id: string
  name: string
  federation: string
  date: string
  location?: string
  country: string
  state?: string
  weight_classes_kg: string[]
  equipment: string
  divisions: string[]
  status: MeetStatus
  current_flight?: string
  current_lift_type: LiftType
  current_round: 1 | 2 | 3
  current_lifter_id?: string
  clock_seconds: number
  clock_running: boolean
  clock_started_at?: string
  created_at: string
  updated_at: string
}

export interface RealtimeLifter {
  id: string
  meet_id: string
  name: string
  lot_number?: number
  flight: string
  division: string
  weight_class_kg: string
  equipment: string
  bodyweight_kg?: number
  squat_opener_kg?: number
  squat_2_kg?: number
  squat_3_kg?: number
  bench_opener_kg?: number
  bench_2_kg?: number
  bench_3_kg?: number
  deadlift_opener_kg?: number
  deadlift_2_kg?: number
  deadlift_3_kg?: number
  squat_1_result?: 'good' | 'no_lift' | 'did_not_attempt'
  squat_2_result?: 'good' | 'no_lift' | 'did_not_attempt'
  squat_3_result?: 'good' | 'no_lift' | 'did_not_attempt'
  bench_1_result?: 'good' | 'no_lift' | 'did_not_attempt'
  bench_2_result?: 'good' | 'no_lift' | 'did_not_attempt'
  bench_3_result?: 'good' | 'no_lift' | 'did_not_attempt'
  deadlift_1_result?: 'good' | 'no_lift' | 'did_not_attempt'
  deadlift_2_result?: 'good' | 'no_lift' | 'did_not_attempt'
  deadlift_3_result?: 'good' | 'no_lift' | 'did_not_attempt'
  best_squat_kg?: number
  best_bench_kg?: number
  best_deadlift_kg?: number
  total_kg?: number
  wilks_points?: number
  dots_points?: number
  notes?: string
}

export interface JudgeDecisionRecord {
  id: string
  meet_id: string
  lifter_id: string
  lift_type: LiftType
  round: 1 | 2 | 3
  judge_position: JudgePosition
  decision: JudgeDecision
  cards: string[]
  submitted_at: string
}

export interface AttemptInfo {
  liftType: LiftType
  round: 1 | 2 | 3
  weightKg: number | null
  label: string // e.g. "Squat — Attempt 2"
}
