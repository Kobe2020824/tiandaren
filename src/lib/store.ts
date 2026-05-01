import { createClient } from "@supabase/supabase-js";
import type { SiteRecord } from "./types";

type SiteRow = {
  id: string;
  domain: string;
  initials: string;
  birthday: string;
  content: SiteRecord["sections"];
  html: string;
  updated_at: string;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } }) : null;

const memoryStore = new Map<string, SiteRecord>();

function rowToRecord(row: SiteRow): SiteRecord {
  return {
    id: row.id,
    domain: row.domain,
    profile: {
      initials: row.initials,
      month: row.birthday.slice(0, 2),
      day: row.birthday.slice(2, 4),
    },
    sections: row.content,
    html: row.html,
    updatedAt: row.updated_at,
  };
}

function recordToRow(record: SiteRecord): SiteRow {
  return {
    id: record.id,
    domain: record.domain,
    initials: record.profile.initials,
    birthday: `${record.profile.month}${record.profile.day}`,
    content: record.sections,
    html: record.html,
    updated_at: record.updatedAt,
  };
}

export async function getSite(siteId: string) {
  if (!supabase) {
    return memoryStore.get(siteId) || null;
  }

  const { data, error } = await supabase.from("sites").select("*").eq("id", siteId).maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? rowToRecord(data as SiteRow) : null;
}

export async function saveSite(record: SiteRecord) {
  if (!supabase) {
    memoryStore.set(record.id, record);
    return record;
  }

  const { data, error } = await supabase
    .from("sites")
    .upsert(recordToRow(record), { onConflict: "id" })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return rowToRecord(data as SiteRow);
}
