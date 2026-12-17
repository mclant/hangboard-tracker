export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
        };
        Insert: {
          id: string;
          display_name?: string | null;
        };
        Update: {
          id?: string;
          display_name?: string | null;
        };
        Relationships: [];
      };
      SessionLogs: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          workout_date: string | null;
          edge_size_mm: number | null;
          sets: Json | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          workout_date?: string | null;
          edge_size_mm?: number | null;
          sets?: Json | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          created_at?: string;
          workout_date?: string | null;
          edge_size_mm?: number | null;
          sets?: Json | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
