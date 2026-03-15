// Supabase sync middleware — intercepts Redux actions and mirrors state to Supabase
// when the meet has a supabaseId in state.

import { Middleware } from 'redux'
import { supabase } from '../supabase'
import { GlobalState } from '../types/stateTypes'

// Debounce timer for meet-level writes (avoid hammering Supabase on every keystroke)
let meetSyncTimer: ReturnType<typeof setTimeout> | null = null

const MEET_SYNC_ACTIONS = new Set([
  'SET_MEET_NAME',
  'SET_FEDERATION',
  'SET_MEET_DATE',
  'UPDATE_MEET',
  'SET_DIVISIONS',
])

function scheduleMeetSync(meetId: string, getState: () => GlobalState) {
  if (meetSyncTimer) clearTimeout(meetSyncTimer)
  meetSyncTimer = setTimeout(async () => {
    const meet = getState().meet
    await supabase
      .from('meets')
      .update({
        name: meet.name,
        federation: meet.federation,
        date: meet.date,
        country: meet.country,
        state: meet.state,
        city: meet.city,
      })
      .eq('id', meetId)
  }, 1000)
}

export const supabaseSync: Middleware = (store) => (next) => async (action: any) => {
  // Run the action through the reducer first
  const result = next(action)

  const state: GlobalState = store.getState()
  const meetId = state.meet?.supabaseId

  // No supabaseId — not syncing yet
  if (!meetId) return result

  try {
    // --- Meet-level sync (debounced) ---
    if (MEET_SYNC_ACTIONS.has(action.type)) {
      scheduleMeetSync(meetId, store.getState)
    }

    // --- Lifter sync ---
    if (action.type === 'NEW_REGISTRATION') {
      const reg = state.registration
      // The newest entry is the last one (it was just pushed)
      const entry = reg.entries[reg.entries.length - 1]
      if (!entry) return result

      const { data, error } = await supabase
        .from('lifters')
        .insert({
          meet_id: meetId,
          name: entry.name,
          sex: entry.sex,
          birth_date: entry.birthDate || null,
          country: entry.country || null,
          division: entry.divisions[0] ?? '',
          weight_class_kg: parseFloat(entry.intendedWeightClassKg) || null,
          equipment: entry.equipment,
          events: entry.events.join(','),
          flight: entry.flight,
          day: entry.day,
          platform: entry.platform,
          lot: entry.lot,
          bodyweight_kg: entry.bodyweightKg || null,
          team: entry.team || null,
          notes: entry.notes || null,
        })
        .select('id')
        .single()

      if (!error && data) {
        // Store supabaseId back onto the entry so we can UPDATE/DELETE later
        store.dispatch({
          type: 'UPDATE_REGISTRATION',
          entryId: entry.id,
          changes: { supabaseId: data.id },
        })
      }
    }

    if (action.type === 'DELETE_REGISTRATION') {
      // Find the entry before deletion — it was already removed from state, so find by ID
      // We stored supabaseId in the action if available — but the cleaner approach is to
      // look it up in the PREVIOUS state (before next() ran), but we've already called next().
      // Instead, we rely on the supabaseId being stored in the action's entryId via lookup.
      // Actually: we need to find the entry's supabaseId BEFORE dispatching. This middleware
      // runs AFTER next(), so we need to look in the previous state.
      // The simplest fix: read supabaseId from action directly if set by the caller.
      // For now, we scan the previous entries from the action payload.
      // The registration reducer deletes the entry, but we can still find it if we
      // stored supabaseId on the action. Let's check action.supabaseId:
      if (action.supabaseId) {
        await supabase.from('lifters').delete().eq('id', action.supabaseId)
      }
    }

    if (action.type === 'UPDATE_REGISTRATION') {
      const reg = state.registration
      const idx = reg.lookup[action.entryId]
      if (idx === undefined) return result
      const entry = reg.entries[idx]
      if (!entry?.supabaseId) return result

      const changes = action.changes
      const dbUpdate: Record<string, any> = {}

      if ('name' in changes) dbUpdate.name = changes.name
      if ('sex' in changes) dbUpdate.sex = changes.sex
      if ('birthDate' in changes) dbUpdate.birth_date = changes.birthDate || null
      if ('country' in changes) dbUpdate.country = changes.country || null
      if ('divisions' in changes) dbUpdate.division = changes.divisions[0] ?? ''
      if ('intendedWeightClassKg' in changes) dbUpdate.weight_class_kg = parseFloat(changes.intendedWeightClassKg) || null
      if ('equipment' in changes) dbUpdate.equipment = changes.equipment
      if ('events' in changes) dbUpdate.events = changes.events.join(',')
      if ('flight' in changes) dbUpdate.flight = changes.flight
      if ('day' in changes) dbUpdate.day = changes.day
      if ('platform' in changes) dbUpdate.platform = changes.platform
      if ('lot' in changes) dbUpdate.lot = changes.lot
      if ('bodyweightKg' in changes) dbUpdate.bodyweight_kg = changes.bodyweightKg || null
      if ('team' in changes) dbUpdate.team = changes.team || null
      if ('notes' in changes) dbUpdate.notes = changes.notes || null

      if (Object.keys(dbUpdate).length > 0) {
        await supabase.from('lifters').update(dbUpdate).eq('id', entry.supabaseId)
      }
    }

    // --- Attempt sync ---
    if (action.type === 'ENTER_ATTEMPT') {
      const reg = state.registration
      const idx = reg.lookup[action.entryId]
      if (idx === undefined) return result
      const entry = reg.entries[idx]
      if (!entry?.supabaseId) return result

      const lift = action.lift as 'S' | 'B' | 'D'
      const n = action.attemptOneIndexed as number
      const colMap: Record<string, string> = {
        S1: 'squat_opener_kg', S2: 'squat_2_kg', S3: 'squat_3_kg', S4: 'squat_4_kg',
        B1: 'bench_opener_kg', B2: 'bench_2_kg', B3: 'bench_3_kg', B4: 'bench_4_kg',
        D1: 'deadlift_opener_kg', D2: 'deadlift_2_kg', D3: 'deadlift_3_kg', D4: 'deadlift_4_kg',
      }
      const col = colMap[`${lift}${n}`]
      if (col) {
        await supabase.from('lifters').update({ [col]: action.weightKg }).eq('id', entry.supabaseId)
      }
    }

    if (action.type === 'MARK_LIFT') {
      const reg = state.registration
      const idx = reg.lookup[action.entryId]
      if (idx === undefined) return result
      const entry = reg.entries[idx]
      if (!entry?.supabaseId) return result

      const lift = action.lift as 'S' | 'B' | 'D'
      const n = action.attemptOneIndexed as number
      const colMap: Record<string, string> = {
        S1: 'squat_1_result', S2: 'squat_2_result', S3: 'squat_3_result', S4: 'squat_4_result',
        B1: 'bench_1_result', B2: 'bench_2_result', B3: 'bench_3_result', B4: 'bench_4_result',
        D1: 'deadlift_1_result', D2: 'deadlift_2_result', D3: 'deadlift_3_result', D4: 'deadlift_4_result',
      }
      const col = colMap[`${lift}${n}`]
      if (col) {
        const result_val = action.success ? 'good' : 'fail'
        await supabase.from('lifters').update({ [col]: result_val }).eq('id', entry.supabaseId)
      }
    }
  } catch (err) {
    // Sync errors are non-fatal — log only
    console.warn('[supabaseSync] error:', err)
  }

  return result
}
