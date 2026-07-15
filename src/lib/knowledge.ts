import { supabase } from './supabase';

export interface KnowledgeEntry {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export interface KnowledgeMatch {
  id: string;
  title: string;
  content: string;
  rank: number;
}

export async function searchKnowledge(query: string, matchCount = 3): Promise<KnowledgeMatch[]> {
  const { data, error } = await supabase.rpc('search_assistant_knowledge', {
    query_text: query,
    match_count: matchCount,
  });
  if (error || !data) return [];
  return data as KnowledgeMatch[];
}

export async function listKnowledge(): Promise<KnowledgeEntry[]> {
  const { data } = await supabase
    .from('assistant_knowledge')
    .select('id, title, content, created_at')
    .order('created_at', { ascending: false });
  return (data ?? []) as KnowledgeEntry[];
}

export async function addKnowledge(title: string, content: string) {
  return supabase.from('assistant_knowledge').insert({ title, content });
}

export async function deleteKnowledge(id: string) {
  return supabase.from('assistant_knowledge').delete().eq('id', id);
}
