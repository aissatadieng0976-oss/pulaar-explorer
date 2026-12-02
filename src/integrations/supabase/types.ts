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
      account_access: {
        Row: {
          paid_until: string | null
          subscription_status: string
          trial_ends_at: string
          trial_started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          paid_until?: string | null
          subscription_status?: string
          trial_ends_at?: string
          trial_started_at?: string
          user_id: string
        }
        Update: {
          paid_until?: string | null
          subscription_status?: string
          trial_ends_at?: string
          trial_started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      account_bans: {
        Row: {
          banned_at: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          banned_at?: string
          reason: string
          user_id: string
        }
        Update: {
          banned_at?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      parent_controls: {
        Row: {
          child_user_id: string
          parent_user_id: string
          pin_hash: string
          screen_minutes: number
        }
        ComputedFields: never
        Insert: {
          child_user_id: string
          parent_user_id: string
          pin_hash: string
          screen_minutes?: number
        }
        Update: {
          child_user_id?: string
          parent_user_id?: string
          pin_hash?: string
          screen_minutes?: number
        }
        Relationships: []
      }
      parental_settings: {
        Row: {
          created_at: string
          pin_hash: string
          screen_minutes: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          pin_hash: string
          screen_minutes?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          pin_hash?: string
          screen_minutes?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          birth_date: string
          created_at: string
          first_name: string
          id: string
          last_name: string
          parent_email: string | null
          parent_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          birth_date: string
          created_at?: string
          first_name: string
          id: string
          last_name: string
          parent_email?: string | null
          parent_user_id?: string | null
        }
        Update: {
          birth_date?: string
          created_at?: string
          first_name?: string
          id?: string
          last_name?: string
          parent_email?: string | null
          parent_user_id?: string | null
        }
        Relationships: []
      }
      screen_time_usage: {
        Row: {
          day: string
          seconds: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day: string
          seconds?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          day?: string
          seconds?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_screen_seconds: { Args: { added: number }; Returns: undefined }
      admin_ban_account: {
        Args: { reason: string; target: string }
        Returns: undefined
      }
      admin_grant_days: {
        Args: { days: number; target: string }
        Returns: string
      }
      admin_list_accounts: {
        Args: Record<PropertyKey, never>
        Returns: {
          ban_reason: string
          banned_at: string
          created_at: string
          email: string
          first_name: string
          last_name: string
          paid_until: string
          subscription_status: string
          trial_ends_at: string
          user_id: string
        }[]
      }
      change_parental_pin: {
        Args: { daily_minutes?: number; new_pin: string; old_pin: string }
        Returns: boolean
      }
      check_parental_pin: {
        Args: {
          child_id: string
          new_screen_minutes?: number
          parental_pin: string
        }
        Returns: boolean
      }
      claim_pulaar_child: {
        Args: { child_email: string; parental_pin: string }
        Returns: undefined
      }
      ensure_account_access: {
        Args: { browser_started_at?: string }
        Returns: {
          paid_until: string | null
          subscription_status: string
          trial_ends_at: string
          trial_started_at: string
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "account_access"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_screen_time_state: {
        Args: Record<PropertyKey, never>
        Returns: {
          blocked: boolean
          limit_minutes: number
          used_seconds: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      permanently_ban_account: { Args: { reason: string }; Returns: undefined }
      register_pulaar_profile: {
        Args: {
          dob: string
          family_name: string
          given_name: string
          guardian_email?: string
        }
        Returns: undefined
      }
      verify_parental_pin: { Args: { pin: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
