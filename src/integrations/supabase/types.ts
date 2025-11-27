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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          email: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          cnpj: string | null
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          cnpj?: string | null
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          cnpj?: string | null
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category: Database["public"]["Enums"]["expense_category"]
          created_at: string
          description: string
          due_date: string
          group_id: string | null
          id: string
          payment_date: string | null
          project_id: string | null
          receipt_url: string | null
          recurrence: Database["public"]["Enums"]["expense_recurrence"]
          status: Database["public"]["Enums"]["financial_status"]
          updated_at: string
        }
        Insert: {
          amount: number
          category: Database["public"]["Enums"]["expense_category"]
          created_at?: string
          description: string
          due_date: string
          group_id?: string | null
          id?: string
          payment_date?: string | null
          project_id?: string | null
          receipt_url?: string | null
          recurrence: Database["public"]["Enums"]["expense_recurrence"]
          status?: Database["public"]["Enums"]["financial_status"]
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: Database["public"]["Enums"]["expense_category"]
          created_at?: string
          description?: string
          due_date?: string
          group_id?: string | null
          id?: string
          payment_date?: string | null
          project_id?: string | null
          receipt_url?: string | null
          recurrence?: Database["public"]["Enums"]["expense_recurrence"]
          status?: Database["public"]["Enums"]["financial_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          audio_filename: string | null
          company: string
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string
        }
        Insert: {
          audio_filename?: string | null
          company: string
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone: string
        }
        Update: {
          audio_filename?: string | null
          company?: string
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string
        }
        Relationships: []
      }
      product_feedbacks: {
        Row: {
          adjustment_suggestion: string
          created_at: string
          email: string
          id: string
          image_urls: string[] | null
        }
        Insert: {
          adjustment_suggestion: string
          created_at?: string
          email: string
          id?: string
          image_urls?: string[] | null
        }
        Update: {
          adjustment_suggestion?: string
          created_at?: string
          email?: string
          id?: string
          image_urls?: string[] | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          client_id: string
          created_at: string
          end_date: string | null
          id: string
          name: string
          start_date: string | null
          status: string
          updated_at: string
        }
        Insert: {
          client_id: string
          created_at?: string
          end_date?: string | null
          id?: string
          name: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          end_date?: string | null
          id?: string
          name?: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      revenues: {
        Row: {
          amount: number
          client_id: string
          created_at: string
          due_date: string
          group_id: string | null
          id: string
          installment: string | null
          invoice_date: string | null
          invoice_url: string | null
          payment_date: string | null
          project: string
          project_id: string | null
          status: Database["public"]["Enums"]["financial_status"]
          updated_at: string
        }
        Insert: {
          amount: number
          client_id: string
          created_at?: string
          due_date: string
          group_id?: string | null
          id?: string
          installment?: string | null
          invoice_date?: string | null
          invoice_url?: string | null
          payment_date?: string | null
          project: string
          project_id?: string | null
          status?: Database["public"]["Enums"]["financial_status"]
          updated_at?: string
        }
        Update: {
          amount?: number
          client_id?: string
          created_at?: string
          due_date?: string
          group_id?: string | null
          id?: string
          installment?: string | null
          invoice_date?: string | null
          invoice_url?: string | null
          payment_date?: string | null
          project?: string
          project_id?: string | null
          status?: Database["public"]["Enums"]["financial_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "revenues_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revenues_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_management: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          email: string
          id: string
          last_sign_in_at: string | null
          status: Database["public"]["Enums"]["user_status"]
          suspended_at: string | null
          suspended_by: string | null
          user_id: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          email: string
          id?: string
          last_sign_in_at?: string | null
          status?: Database["public"]["Enums"]["user_status"]
          suspended_at?: string | null
          suspended_by?: string | null
          user_id: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          email?: string
          id?: string
          last_sign_in_at?: string | null
          status?: Database["public"]["Enums"]["user_status"]
          suspended_at?: string | null
          suspended_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      validation_survey_responses: {
        Row: {
          budget_range: string
          business_clarity: string
          can_refer_others: boolean
          company: string | null
          company_size: string | null
          contact_phone: string | null
          created_at: string | null
          data_organization_level: string
          data_reading_obstacles: string
          data_types_accessed: string
          data_usage_frequency: string
          delivery_format_other: string | null
          delivery_format_preference: string
          external_solution_description: string | null
          external_solution_sought: boolean
          id: string
          internal_collaboration_available: boolean
          internal_collaborator_role: string | null
          lack_organization_impact: number
          name: string | null
          priorities: string[]
          priorities_other: string | null
          referral_contacts: string | null
          resolution_obstacles: string
          role: string
          role_other: string | null
          sector: string
          sector_other: string | null
          service_relevance: string
          stay_informed: boolean
          tools_other: string | null
          tools_used: string[]
        }
        Insert: {
          budget_range: string
          business_clarity: string
          can_refer_others: boolean
          company?: string | null
          company_size?: string | null
          contact_phone?: string | null
          created_at?: string | null
          data_organization_level: string
          data_reading_obstacles: string
          data_types_accessed: string
          data_usage_frequency: string
          delivery_format_other?: string | null
          delivery_format_preference: string
          external_solution_description?: string | null
          external_solution_sought: boolean
          id?: string
          internal_collaboration_available: boolean
          internal_collaborator_role?: string | null
          lack_organization_impact: number
          name?: string | null
          priorities: string[]
          priorities_other?: string | null
          referral_contacts?: string | null
          resolution_obstacles: string
          role: string
          role_other?: string | null
          sector: string
          sector_other?: string | null
          service_relevance: string
          stay_informed: boolean
          tools_other?: string | null
          tools_used: string[]
        }
        Update: {
          budget_range?: string
          business_clarity?: string
          can_refer_others?: boolean
          company?: string | null
          company_size?: string | null
          contact_phone?: string | null
          created_at?: string | null
          data_organization_level?: string
          data_reading_obstacles?: string
          data_types_accessed?: string
          data_usage_frequency?: string
          delivery_format_other?: string | null
          delivery_format_preference?: string
          external_solution_description?: string | null
          external_solution_sought?: boolean
          id?: string
          internal_collaboration_available?: boolean
          internal_collaborator_role?: string | null
          lack_organization_impact?: number
          name?: string | null
          priorities?: string[]
          priorities_other?: string | null
          referral_contacts?: string | null
          resolution_obstacles?: string
          role?: string
          role_other?: string | null
          sector?: string
          sector_other?: string | null
          service_relevance?: string
          stay_informed?: boolean
          tools_other?: string | null
          tools_used?: string[]
        }
        Relationships: []
      }
    }
    Views: {
      validation_survey_stats: {
        Row: {
          avg_organization_impact: number | null
          budget_10k_15k: number | null
          budget_15k_20k: number | null
          budget_1k_5k: number | null
          budget_5k_10k: number | null
          budget_above_20k: number | null
          budget_up_to_1k: number | null
          can_refer: number | null
          clear_business: number | null
          continuous_preference: number | null
          daily_users: number | null
          has_internal_collaborator: number | null
          low_relevant: number | null
          monthly_users: number | null
          no_clarity: number | null
          not_relevant: number | null
          partial_clarity: number | null
          partially_organized: number | null
          pontual_preference: number | null
          rarely_users: number | null
          relevant: number | null
          role_analyst: number | null
          role_assistant: number | null
          role_coordinator: number | null
          role_director: number | null
          role_manager: number | null
          role_other: number | null
          role_owner: number | null
          sector_agro: number | null
          sector_commerce: number | null
          sector_education: number | null
          sector_finance: number | null
          sector_health: number | null
          sector_industry: number | null
          sector_other: number | null
          sector_services: number | null
          sector_tech: number | null
          size_1: number | null
          size_10_49: number | null
          size_2_9: number | null
          size_250_499: number | null
          size_50_249: number | null
          size_500_plus: number | null
          sought_external_solution: number | null
          total_responses: number | null
          very_dispersed: number | null
          very_organized: number | null
          very_relevant: number | null
          wants_updates: number | null
          weekly_users: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      expense_category:
        | "Contabilidade"
        | "Plataformas"
        | "Encargos"
        | "Pró-labore"
        | "Marketing"
        | "Terceirizados"
        | "Planejado"
        | "Lucro"
      expense_recurrence: "Mensal" | "Parcelado" | "Único" | "Anual"
      financial_status: "Planejado" | "Pago"
      user_status:
        | "pending_verification"
        | "verified"
        | "approved"
        | "suspended"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      expense_category: [
        "Contabilidade",
        "Plataformas",
        "Encargos",
        "Pró-labore",
        "Marketing",
        "Terceirizados",
        "Planejado",
        "Lucro",
      ],
      expense_recurrence: ["Mensal", "Parcelado", "Único", "Anual"],
      financial_status: ["Planejado", "Pago"],
      user_status: [
        "pending_verification",
        "verified",
        "approved",
        "suspended",
      ],
    },
  },
} as const
