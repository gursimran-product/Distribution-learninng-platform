/**
 * Hand-authored to match supabase/migrations/*.sql. Regenerate with
 * `pnpm db:types` once the project is linked (`supabase link`) — that
 * requires the database password, which this environment does not have.
 * Keep this file and the migrations in sync until then.
 */
export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type Database = {
  public: {
    Tables: {
      courses: {
        Row: {
          id: string;
          slug: string;
          title: string;
          description: string;
          status: 'live' | 'coming_soon';
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          description: string;
          status: 'live' | 'coming_soon';
          sort_order: number;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['courses']['Insert']>;
        Relationships: [];
      };
      modules: {
        Row: {
          id: string;
          course_id: string;
          seq: string;
          sort_order: number;
          name: string;
          summary: string | null;
          is_free: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          seq: string;
          sort_order: number;
          name: string;
          summary?: string | null;
          is_free?: boolean;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['modules']['Insert']>;
        Relationships: [];
      };
      resources: {
        Row: {
          id: string;
          module_id: string;
          sort_order: number;
          kind: 'video' | 'search';
          title: string;
          topics: string[];
          priority: 'core' | 'supporting';
          youtube_id: string | null;
          search_query: string | null;
          deleted_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          module_id: string;
          sort_order: number;
          kind: 'video' | 'search';
          title: string;
          topics?: string[];
          priority: 'core' | 'supporting';
          youtube_id?: string | null;
          search_query?: string | null;
          deleted_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['resources']['Insert']>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          display_name: string;
          email: string;
          plan: string;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          email: string;
          plan?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      resource_progress: {
        Row: {
          user_id: string;
          resource_id: string;
          status: 'in_progress' | 'completed';
          started_at: string;
          completed_at: string | null;
        };
        Insert: {
          user_id: string;
          resource_id: string;
          status?: 'in_progress' | 'completed';
          started_at?: string;
          completed_at?: string | null;
        };
        Update: Partial<Database['public']['Tables']['resource_progress']['Insert']>;
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: {
          id: string;
          email: string;
          status: string;
          source: string;
          confirm_token: string;
          confirmed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          status?: string;
          source: string;
          confirm_token?: string;
          confirmed_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['newsletter_subscribers']['Insert']>;
        Relationships: [];
      };
    };
    Views: {
      module_progress_v: {
        Row: {
          module_id: string | null;
          user_id: string | null;
          total_resources: number | null;
          completed_resources: number | null;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: {
      course_status: 'live' | 'coming_soon';
      resource_kind: 'video' | 'search';
      resource_priority: 'core' | 'supporting';
      progress_status: 'in_progress' | 'completed';
    };
  };
};
