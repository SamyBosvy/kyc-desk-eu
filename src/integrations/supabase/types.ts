export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      adverse_media_searches: {
        Row: {
          alert_id: string | null
          conclusion: string
          created_at: string
          id: string
          merchant_id: string
          results: NonNullable<Json>
          searched_by: string | null
          sources: string[]
          terms: string
        }
        ComputedFields: never
        Insert: {
          alert_id?: string | null
          conclusion: string
          created_at?: string
          id?: string
          merchant_id: string
          results?: NonNullable<Json>
          searched_by?: string | null
          sources?: string[]
          terms: string
        }
        Update: {
          alert_id?: string | null
          conclusion?: string
          created_at?: string
          id?: string
          merchant_id?: string
          results?: NonNullable<Json>
          searched_by?: string | null
          sources?: string[]
          terms?: string
        }
        Relationships: [
          {
            foreignKeyName: "adverse_media_searches_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "alerts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "adverse_media_searches_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      alert_transactions: {
        Row: {
          alert_id: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          alert_id: string
          transaction_id: string
        }
        Update: {
          alert_id?: string
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alert_transactions_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "alerts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alert_transactions_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      alerts: {
        Row: {
          analyst_name: string
          approved_by: string | null
          assigned_to: string | null
          created_at: string
          disposed_at: string | null
          facts: NonNullable<Json>
          id: string
          merchant_id: string
          prepared_by: string | null
          rationale: string
          reference: string
          rule: string
          score: number
          sla_due: string
          status: string
        }
        ComputedFields: never
        Insert: {
          analyst_name?: string
          approved_by?: string | null
          assigned_to?: string | null
          created_at?: string
          disposed_at?: string | null
          facts?: NonNullable<Json>
          id?: string
          merchant_id: string
          prepared_by?: string | null
          rationale?: string
          reference: string
          rule: string
          score: number
          sla_due?: string
          status?: string
        }
        Update: {
          analyst_name?: string
          approved_by?: string | null
          assigned_to?: string | null
          created_at?: string
          disposed_at?: string | null
          facts?: NonNullable<Json>
          id?: string
          merchant_id?: string
          prepared_by?: string | null
          rationale?: string
          reference?: string
          rule?: string
          score?: number
          sla_due?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "alerts_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      allowed_emails: {
        Row: {
          created_at: string
          email: string
          invited_by: string | null
          revoked: boolean
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          invited_by?: string | null
          revoked?: boolean
          role?: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          created_at?: string
          email?: string
          invited_by?: string | null
          revoked?: boolean
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      audit_events: {
        Row: {
          action: string
          actor_id: string | null
          actor_name: string
          after_data: Json | null
          alert_id: string | null
          before_data: Json | null
          created_at: string
          id: string
          merchant_id: string | null
          rationale: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_name?: string
          after_data?: Json | null
          alert_id?: string | null
          before_data?: Json | null
          created_at?: string
          id?: string
          merchant_id?: string | null
          rationale?: string
          workspace_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_name?: string
          after_data?: Json | null
          alert_id?: string | null
          before_data?: Json | null
          created_at?: string
          id?: string
          merchant_id?: string | null
          rationale?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      decisions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          id: string
          merchant_id: string
          outcome: string
          prepared_by: string
          rationale: string
          status: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          id?: string
          merchant_id: string
          outcome: string
          prepared_by: string
          rationale: string
          status?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          id?: string
          merchant_id?: string
          outcome?: string
          prepared_by?: string
          rationale?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "decisions_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          expiry_date: string | null
          file_path: string | null
          id: string
          issue_date: string | null
          merchant_id: string
          name_on_document: string
          person_id: string | null
          reason: string
          status: string
          type: string
        }
        ComputedFields: never
        Insert: {
          expiry_date?: string | null
          file_path?: string | null
          id?: string
          issue_date?: string | null
          merchant_id: string
          name_on_document?: string
          person_id?: string | null
          reason?: string
          status?: string
          type: string
        }
        Update: {
          expiry_date?: string | null
          file_path?: string | null
          id?: string
          issue_date?: string | null
          merchant_id?: string
          name_on_document?: string
          person_id?: string | null
          reason?: string
          status?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "persons"
            referencedColumns: ["id"]
          },
        ]
      }
      memos: {
        Row: {
          ai_used: boolean
          author_id: string | null
          id: string
          merchant_id: string
          sections: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          ai_used?: boolean
          author_id?: string | null
          id?: string
          merchant_id: string
          sections?: NonNullable<Json>
        }
        Update: {
          ai_used?: boolean
          author_id?: string | null
          id?: string
          merchant_id?: string
          sections?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "memos_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      merchants: {
        Row: {
          analyst_name: string
          assigned_to: string | null
          case_type: string
          country: string
          created_at: string
          deleted_at: string | null
          edd_required: boolean
          expected_volume: number
          facts: NonNullable<Json>
          id: string
          legal_form: string
          legal_name: string
          mcc: string
          products: string[]
          reference: string
          registration_number: string
          risk: string
          sector: string
          sla_due: string
          status: string
          trading_name: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          analyst_name?: string
          assigned_to?: string | null
          case_type?: string
          country?: string
          created_at?: string
          deleted_at?: string | null
          edd_required?: boolean
          expected_volume?: number
          facts?: NonNullable<Json>
          id?: string
          legal_form?: string
          legal_name: string
          mcc?: string
          products?: string[]
          reference: string
          registration_number?: string
          risk?: string
          sector?: string
          sla_due?: string
          status?: string
          trading_name?: string
          workspace_id: string
        }
        Update: {
          analyst_name?: string
          assigned_to?: string | null
          case_type?: string
          country?: string
          created_at?: string
          deleted_at?: string | null
          edd_required?: boolean
          expected_volume?: number
          facts?: NonNullable<Json>
          id?: string
          legal_form?: string
          legal_name?: string
          mcc?: string
          products?: string[]
          reference?: string
          registration_number?: string
          risk?: string
          sector?: string
          sla_due?: string
          status?: string
          trading_name?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "merchants_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      monitoring_rules: {
        Row: {
          code: string
          enabled: boolean
          id: string
          parameters: NonNullable<Json>
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          enabled?: boolean
          id?: string
          parameters?: NonNullable<Json>
          workspace_id: string
        }
        Update: {
          code?: string
          enabled?: boolean
          id?: string
          parameters?: NonNullable<Json>
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "monitoring_rules_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      news_items: {
        Row: {
          id: string
          published_at: string
          relevance: string
          source: string
          subject: string
          title_en: string
          title_fr: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          published_at: string
          relevance?: string
          source?: string
          subject: string
          title_en: string
          title_fr: string
          workspace_id: string
        }
        Update: {
          id?: string
          published_at?: string
          relevance?: string
          source?: string
          subject?: string
          title_en?: string
          title_fr?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      ownership_links: {
        Row: {
          control_type: string
          id: string
          merchant_id: string
          nominee: boolean
          owned_name: string
          owner_country: string
          owner_name: string
          person_id: string | null
          shares: number
          voting_rights: number
        }
        ComputedFields: never
        Insert: {
          control_type?: string
          id?: string
          merchant_id: string
          nominee?: boolean
          owned_name: string
          owner_country?: string
          owner_name: string
          person_id?: string | null
          shares: number
          voting_rights: number
        }
        Update: {
          control_type?: string
          id?: string
          merchant_id?: string
          nominee?: boolean
          owned_name?: string
          owner_country?: string
          owner_name?: string
          person_id?: string | null
          shares?: number
          voting_rights?: number
        }
        Relationships: [
          {
            foreignKeyName: "ownership_links_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_links_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "persons"
            referencedColumns: ["id"]
          },
        ]
      }
      persons: {
        Row: {
          date_of_birth: string | null
          full_name: string
          id: string
          id_reference: string
          merchant_id: string
          nationality: string
          pep: string
          residence: string
          roles: string[]
        }
        ComputedFields: never
        Insert: {
          date_of_birth?: string | null
          full_name: string
          id?: string
          id_reference?: string
          merchant_id: string
          nationality?: string
          pep?: string
          residence?: string
          roles?: string[]
        }
        Update: {
          date_of_birth?: string | null
          full_name?: string
          id?: string
          id_reference?: string
          merchant_id?: string
          nationality?: string
          pep?: string
          residence?: string
          roles?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "persons_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          display_name: string
          id: string
          language: string
          theme: string
        }
        ComputedFields: never
        Insert: {
          display_name?: string
          id: string
          language?: string
          theme?: string
        }
        Update: {
          display_name?: string
          id?: string
          language?: string
          theme?: string
        }
        Relationships: []
      }
      report_drafts: {
        Row: {
          alert_id: string
          approved_by: string | null
          created_at: string
          id: string
          merchant_id: string
          prepared_by: string
          sections: NonNullable<Json>
          status: string
          validated_at: string | null
        }
        ComputedFields: never
        Insert: {
          alert_id: string
          approved_by?: string | null
          created_at?: string
          id?: string
          merchant_id: string
          prepared_by: string
          sections?: NonNullable<Json>
          status?: string
          validated_at?: string | null
        }
        Update: {
          alert_id?: string
          approved_by?: string | null
          created_at?: string
          id?: string
          merchant_id?: string
          prepared_by?: string
          sections?: NonNullable<Json>
          status?: string
          validated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "report_drafts_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "alerts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_drafts_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      risk_assessments: {
        Row: {
          band: string
          factors: NonNullable<Json>
          id: string
          merchant_id: string
          next_review: string | null
          override_reason: string
        }
        ComputedFields: never
        Insert: {
          band?: string
          factors?: NonNullable<Json>
          id?: string
          merchant_id: string
          next_review?: string | null
          override_reason?: string
        }
        Update: {
          band?: string
          factors?: NonNullable<Json>
          id?: string
          merchant_id?: string
          next_review?: string | null
          override_reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "risk_assessments_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      screening_hits: {
        Row: {
          details: NonNullable<Json>
          disposition: string
          id: string
          list_type: string
          matched_name: string
          merchant_id: string
          person_id: string | null
          rationale: string
          score: number
        }
        ComputedFields: never
        Insert: {
          details?: NonNullable<Json>
          disposition?: string
          id?: string
          list_type: string
          matched_name: string
          merchant_id: string
          person_id?: string | null
          rationale?: string
          score: number
        }
        Update: {
          details?: NonNullable<Json>
          disposition?: string
          id?: string
          list_type?: string
          matched_name?: string
          merchant_id?: string
          person_id?: string | null
          rationale?: string
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "screening_hits_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "screening_hits_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "persons"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          card_fingerprint: string
          channel: string
          id: string
          merchant_id: string
          occurred_at: string
          payer_country: string
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          card_fingerprint: string
          channel?: string
          id?: string
          merchant_id: string
          occurred_at: string
          payer_country?: string
          type?: string
        }
        Update: {
          amount?: number
          card_fingerprint?: string
          channel?: string
          id?: string
          merchant_id?: string
          occurred_at?: string
          payer_country?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "merchants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          active: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          active?: boolean
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      workspace_settings: {
        Row: {
          high_risk_countries: string[]
          high_risk_mcc: string[]
          review_years: NonNullable<Json>
          risk_weights: NonNullable<Json>
          screening_threshold: number
          sector_norms: NonNullable<Json>
          sla_days: number
          ubo_threshold: number
          volume_edd_multiple: number
          watchlists: NonNullable<Json>
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          high_risk_countries?: string[]
          high_risk_mcc?: string[]
          review_years?: NonNullable<Json>
          risk_weights?: NonNullable<Json>
          screening_threshold?: number
          sector_norms?: NonNullable<Json>
          sla_days?: number
          ubo_threshold?: number
          volume_edd_multiple?: number
          watchlists?: NonNullable<Json>
          workspace_id: string
        }
        Update: {
          high_risk_countries?: string[]
          high_risk_mcc?: string[]
          review_years?: NonNullable<Json>
          risk_weights?: NonNullable<Json>
          screening_threshold?: number
          sector_norms?: NonNullable<Json>
          sla_days?: number
          ubo_threshold?: number
          volume_edd_multiple?: number
          watchlists?: NonNullable<Json>
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_settings_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          id: string
          is_demo: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_demo?: boolean
          name: string
        }
        Update: {
          id?: string
          is_demo?: boolean
          name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      alert_action: {
        Args: { _action: string; _id: string; _rationale: string }
        Returns: string
      }
      approve_alert: {
        Args: { _comment: string; _id: string }
        Returns: undefined
      }
      can_edit_case: { Args: { _id: string }; Returns: boolean }
      can_read_case: { Args: { _id: string }; Returns: boolean }
      case_has_ubo: { Args: { _id: string }; Returns: boolean }
      check_case_ready: { Args: { _id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_member: { Args: Record<PropertyKey, never>; Returns: boolean }
      owner_case_lifecycle: {
        Args: {
          _action: string
          _confirmation: string
          _id: string
          _reason: string
        }
        Returns: string
      }
      report_action: {
        Args: { _action: string; _id: string; _sections: Json }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "owner" | "analyst" | "reviewer" | "viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["owner", "analyst", "reviewer", "viewer"],
    },
  },
} as const
