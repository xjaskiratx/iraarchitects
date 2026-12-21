import { localJournalArticles, localProjects } from '@/data/studioData'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import type { EnquiryPayload, JournalArticle, Project } from '@/types/architecture'

export async function getProjects(): Promise<Project[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('sort_order', { ascending: true })

    if (!error && data) {
      return data as Project[]
    }
  }
  return localProjects
}

export async function getJournalArticles(): Promise<JournalArticle[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('journal_articles')
      .select('*')
      .order('published_at', { ascending: false })

    if (!error && data) {
      return data as JournalArticle[]
    }
  }
  return localJournalArticles
}

export async function submitEnquiry(payload: EnquiryPayload): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('enquiries').insert([payload])
    if (error) {
      return { ok: false, error: error.message }
    }
    return { ok: true }
  }

  // Local fallback until Supabase is connected
  console.info('[Enquiry mock submission]', payload)
  return { ok: true }
}
