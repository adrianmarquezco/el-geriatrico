import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { eventId, bonusMoney } = await request.json()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: residence } = await supabase
    .from('residences').select('id, money').eq('user_id', user.id).single()
  if (!residence) return NextResponse.json({ error: 'No residence' }, { status: 404 })

  const { data } = await supabase.rpc('resolve_event', {
    p_event_id: eventId,
    p_residence_id: residence.id,
  })

  if (bonusMoney && bonusMoney > 0) {
    await supabase
      .from('residences')
      .update({ money: residence.money + bonusMoney })
      .eq('id', residence.id)
  }

  return NextResponse.json({ ...(data || {}), bonusMoney: bonusMoney || 0 })
}
