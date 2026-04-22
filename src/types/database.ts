export interface Profile {
  id: string;
  display_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Accomplishment {
  id: string;
  user_id: string;
  client_id: string | null;
  title: string;
  note: string | null;
  done_at: string;
  created_at: string;
  updated_at: string;
}

export interface AccomplishmentInsert {
  title: string;
  note?: string | null;
  done_at?: string;
  client_id: string;
}

export interface AccomplishmentUpdate {
  title?: string;
  note?: string | null;
  done_at?: string;
}
