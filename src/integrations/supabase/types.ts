export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      ai_analysis: {
        Row: {
          analysis_type: string;
          complaint_id: string | null;
          created_at: string;
          created_by: string | null;
          details: Json;
          id: string;
          input_summary: string | null;
          predicted_category: string | null;
          priority: string | null;
          risk_score: number | null;
          verdict: string | null;
        };
        Insert: {
          analysis_type: string;
          complaint_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          details?: Json;
          id?: string;
          input_summary?: string | null;
          predicted_category?: string | null;
          priority?: string | null;
          risk_score?: number | null;
          verdict?: string | null;
        };
        Update: {
          analysis_type?: string;
          complaint_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          details?: Json;
          id?: string;
          input_summary?: string | null;
          predicted_category?: string | null;
          priority?: string | null;
          risk_score?: number | null;
          verdict?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "ai_analysis_complaint_id_fkey";
            columns: ["complaint_id"];
            isOneToOne: false;
            referencedRelation: "complaints";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_logs: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          entity: string | null;
          entity_id: string | null;
          id: string;
          meta: Json;
        };
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          entity?: string | null;
          entity_id?: string | null;
          id?: string;
          meta?: Json;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          entity?: string | null;
          entity_id?: string | null;
          id?: string;
          meta?: Json;
        };
        Relationships: [];
      };
      case_notes: {
        Row: {
          author_id: string;
          complaint_id: string;
          created_at: string;
          id: string;
          internal: boolean;
          note: string;
        };
        Insert: {
          author_id: string;
          complaint_id: string;
          created_at?: string;
          id?: string;
          internal?: boolean;
          note: string;
        };
        Update: {
          author_id?: string;
          complaint_id?: string;
          created_at?: string;
          id?: string;
          internal?: boolean;
          note?: string;
        };
        Relationships: [
          {
            foreignKeyName: "case_notes_complaint_id_fkey";
            columns: ["complaint_id"];
            isOneToOne: false;
            referencedRelation: "complaints";
            referencedColumns: ["id"];
          },
        ];
      };
      complaints: {
        Row: {
          amount_lost: number | null;
          assigned_to: string | null;
          category: Database["public"]["Enums"]["complaint_category"];
          complaint_number: string;
          created_at: string;
          description: string;
          id: string;
          incident_date: string | null;
          priority: Database["public"]["Enums"]["priority_level"];
          severity_score: number;
          state: string | null;
          status: Database["public"]["Enums"]["complaint_status"];
          suspect_details: string | null;
          suspect_email: string | null;
          suspect_mobile: string | null;
          updated_at: string;
          user_id: string;
          victim_address: string | null;
          victim_email: string;
          victim_name: string;
          victim_phone: string;
          website_url: string | null;
        };
        Insert: {
          amount_lost?: number | null;
          assigned_to?: string | null;
          category?: Database["public"]["Enums"]["complaint_category"];
          complaint_number?: string;
          created_at?: string;
          description: string;
          id?: string;
          incident_date?: string | null;
          priority?: Database["public"]["Enums"]["priority_level"];
          severity_score?: number;
          state?: string | null;
          status?: Database["public"]["Enums"]["complaint_status"];
          suspect_details?: string | null;
          suspect_email?: string | null;
          suspect_mobile?: string | null;
          updated_at?: string;
          user_id: string;
          victim_address?: string | null;
          victim_email: string;
          victim_name: string;
          victim_phone: string;
          website_url?: string | null;
        };
        Update: {
          amount_lost?: number | null;
          assigned_to?: string | null;
          category?: Database["public"]["Enums"]["complaint_category"];
          complaint_number?: string;
          created_at?: string;
          description?: string;
          id?: string;
          incident_date?: string | null;
          priority?: Database["public"]["Enums"]["priority_level"];
          severity_score?: number;
          state?: string | null;
          status?: Database["public"]["Enums"]["complaint_status"];
          suspect_details?: string | null;
          suspect_email?: string | null;
          suspect_mobile?: string | null;
          updated_at?: string;
          user_id?: string;
          victim_address?: string | null;
          victim_email?: string;
          victim_name?: string;
          victim_phone?: string;
          website_url?: string | null;
        };
        Relationships: [];
      };
      court_hearings: {
        Row: {
          complaint_id: string;
          court_name: string;
          created_at: string;
          created_by: string;
          hearing_date: string;
          id: string;
          judge_name: string | null;
          notes: string | null;
          outcome: string | null;
        };
        Insert: {
          complaint_id: string;
          court_name: string;
          created_at?: string;
          created_by: string;
          hearing_date: string;
          id?: string;
          judge_name?: string | null;
          notes?: string | null;
          outcome?: string | null;
        };
        Update: {
          complaint_id?: string;
          court_name?: string;
          created_at?: string;
          created_by?: string;
          hearing_date?: string;
          id?: string;
          judge_name?: string | null;
          notes?: string | null;
          outcome?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "court_hearings_complaint_id_fkey";
            columns: ["complaint_id"];
            isOneToOne: false;
            referencedRelation: "complaints";
            referencedColumns: ["id"];
          },
        ];
      };
      cyber_alerts: {
        Row: {
          id: string;
          published_at: string;
          region: string | null;
          severity: Database["public"]["Enums"]["priority_level"];
          summary: string;
          title: string;
        };
        Insert: {
          id?: string;
          published_at?: string;
          region?: string | null;
          severity?: Database["public"]["Enums"]["priority_level"];
          summary: string;
          title: string;
        };
        Update: {
          id?: string;
          published_at?: string;
          region?: string | null;
          severity?: Database["public"]["Enums"]["priority_level"];
          summary?: string;
          title?: string;
        };
        Relationships: [];
      };
      evidence: {
        Row: {
          complaint_id: string;
          created_at: string;
          custody_log: Json;
          file_name: string;
          file_path: string;
          file_size: number | null;
          file_type: string | null;
          id: string;
          sha256_hash: string;
          uploaded_by: string;
          verified: boolean;
          verified_at: string | null;
          verified_by: string | null;
        };
        Insert: {
          complaint_id: string;
          created_at?: string;
          custody_log?: Json;
          file_name: string;
          file_path: string;
          file_size?: number | null;
          file_type?: string | null;
          id?: string;
          sha256_hash: string;
          uploaded_by: string;
          verified?: boolean;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          complaint_id?: string;
          created_at?: string;
          custody_log?: Json;
          file_name?: string;
          file_path?: string;
          file_size?: number | null;
          file_type?: string | null;
          id?: string;
          sha256_hash?: string;
          uploaded_by?: string;
          verified?: boolean;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "evidence_complaint_id_fkey";
            columns: ["complaint_id"];
            isOneToOne: false;
            referencedRelation: "complaints";
            referencedColumns: ["id"];
          },
        ];
      };
      law_sections: {
        Row: {
          created_at: string;
          fine: string | null;
          id: string;
          jurisdiction: string | null;
          keywords: string[];
          law_name: string;
          offence: string;
          procedure_overview: string | null;
          punishment: string;
          related_crimes: string[];
          section_number: string;
          title: string;
        };
        Insert: {
          created_at?: string;
          fine?: string | null;
          id?: string;
          jurisdiction?: string | null;
          keywords?: string[];
          law_name: string;
          offence: string;
          procedure_overview?: string | null;
          punishment: string;
          related_crimes?: string[];
          section_number: string;
          title: string;
        };
        Update: {
          created_at?: string;
          fine?: string | null;
          id?: string;
          jurisdiction?: string | null;
          keywords?: string[];
          law_name?: string;
          offence?: string;
          procedure_overview?: string | null;
          punishment?: string;
          related_crimes?: string[];
          section_number?: string;
          title?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          body: string | null;
          created_at: string;
          id: string;
          link: string | null;
          read: boolean;
          title: string;
          user_id: string;
        };
        Insert: {
          body?: string | null;
          created_at?: string;
          id?: string;
          link?: string | null;
          read?: boolean;
          title: string;
          user_id: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          id?: string;
          link?: string | null;
          read?: boolean;
          title?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          address: string | null;
          created_at: string;
          email: string | null;
          full_name: string;
          id: string;
          organisation: string | null;
          phone: string | null;
          updated_at: string;
        };
        Insert: {
          address?: string | null;
          created_at?: string;
          email?: string | null;
          full_name?: string;
          id: string;
          organisation?: string | null;
          phone?: string | null;
          updated_at?: string;
        };
        Update: {
          address?: string | null;
          created_at?: string;
          email?: string | null;
          full_name?: string;
          id?: string;
          organisation?: string | null;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      can_view_complaint: { Args: { _complaint_id: string }; Returns: boolean };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      is_staff: { Args: { _user_id: string }; Returns: boolean };
      owns_complaint: { Args: { _complaint_id: string }; Returns: boolean };
    };
    Enums: {
      app_role: "citizen" | "investigator" | "legal_officer" | "admin";
      complaint_category:
        | "phishing"
        | "online_fraud"
        | "upi_fraud"
        | "credit_card_fraud"
        | "social_media_scam"
        | "identity_theft"
        | "cyber_bullying"
        | "ransomware"
        | "malware_attack"
        | "fake_job_scam"
        | "investment_scam"
        | "crypto_scam"
        | "apk_malware"
        | "other";
      complaint_status:
        | "submitted"
        | "under_review"
        | "investigation_started"
        | "evidence_verification"
        | "legal_processing"
        | "court_proceedings"
        | "closed";
      priority_level: "low" | "medium" | "high" | "critical";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["citizen", "investigator", "legal_officer", "admin"],
      complaint_category: [
        "phishing",
        "online_fraud",
        "upi_fraud",
        "credit_card_fraud",
        "social_media_scam",
        "identity_theft",
        "cyber_bullying",
        "ransomware",
        "malware_attack",
        "fake_job_scam",
        "investment_scam",
        "crypto_scam",
        "apk_malware",
        "other",
      ],
      complaint_status: [
        "submitted",
        "under_review",
        "investigation_started",
        "evidence_verification",
        "legal_processing",
        "court_proceedings",
        "closed",
      ],
      priority_level: ["low", "medium", "high", "critical"],
    },
  },
} as const;
