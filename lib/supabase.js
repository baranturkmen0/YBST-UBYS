import { cookies } from 'next/headers'
import { supabase } from './client'

export async function serverClient(writable = false) {
  const store = await cookies()
  return supabase({
    getAll: () => store.getAll(),
    setAll(values) {
      if (!writable) return
      for (const { name, value, options } of values) store.set(name, value, options)
    },
  })
}
