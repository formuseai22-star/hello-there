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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          image: string
          name: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id: string
          image?: string
          name: NonNullable<Json>
        }
        Update: {
          id?: string
          image?: string
          name?: NonNullable<Json>
        }
        Relationships: []
      }
      hero_slides: {
        Row: {
          cta: NonNullable<Json>
          cta2: NonNullable<Json>
          eyebrow: NonNullable<Json>
          headline: NonNullable<Json>
          id: string
          image: string
          sub: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cta: NonNullable<Json>
          cta2: NonNullable<Json>
          eyebrow: NonNullable<Json>
          headline: NonNullable<Json>
          id: string
          image?: string
          sub: NonNullable<Json>
        }
        Update: {
          cta?: NonNullable<Json>
          cta2?: NonNullable<Json>
          eyebrow?: NonNullable<Json>
          headline?: NonNullable<Json>
          id?: string
          image?: string
          sub?: NonNullable<Json>
        }
        Relationships: []
      }
      orders: {
        Row: {
          created_at: string
          customer: NonNullable<Json>
          delivery_fee: number
          id: string
          lang: string
          lines: NonNullable<Json>
          message: string
          subtotal: number
          total: number
          whatsapp_url: string
          zone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer: NonNullable<Json>
          delivery_fee: number
          id: string
          lang: string
          lines: NonNullable<Json>
          message: string
          subtotal: number
          total: number
          whatsapp_url: string
          zone: string
        }
        Update: {
          created_at?: string
          customer?: NonNullable<Json>
          delivery_fee?: number
          id?: string
          lang?: string
          lines?: NonNullable<Json>
          message?: string
          subtotal?: number
          total?: number
          whatsapp_url?: string
          zone?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category_id: string
          compare_price: number
          description: NonNullable<Json>
          featured: boolean
          id: string
          images: string[]
          in_stock: boolean
          name: NonNullable<Json>
          price: number
          rating: number
          reviews: number
          sizes: string[]
          variants: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category_id: string
          compare_price?: number
          description: NonNullable<Json>
          featured?: boolean
          id: string
          images?: string[]
          in_stock?: boolean
          name: NonNullable<Json>
          price: number
          rating?: number
          reviews?: number
          sizes?: string[]
          variants?: NonNullable<Json>
        }
        Update: {
          category_id?: string
          compare_price?: number
          description?: NonNullable<Json>
          featured?: boolean
          id?: string
          images?: string[]
          in_stock?: boolean
          name?: NonNullable<Json>
          price?: number
          rating?: number
          reviews?: number
          sizes?: string[]
          variants?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          id: string
          username: string
        }
        Update: {
          id?: string
          username?: string
        }
        Relationships: []
      }
      promo_banners: {
        Row: {
          category_id: string
          cta: NonNullable<Json>
          headline: NonNullable<Json>
          id: string
          image: string
          sub: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category_id: string
          cta: NonNullable<Json>
          headline: NonNullable<Json>
          id: string
          image?: string
          sub: NonNullable<Json>
        }
        Update: {
          category_id?: string
          cta?: NonNullable<Json>
          headline?: NonNullable<Json>
          id?: string
          image?: string
          sub?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "promo_banners_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      store_settings: {
        Row: {
          accent_color: string
          announcement: NonNullable<Json>
          brand_name: NonNullable<Json>
          default_lang: string
          delivery_dhaka: number
          delivery_outside: number
          facebook: string
          hero_video_enabled: boolean
          hero_video_url: string
          id: boolean
          instagram: string
          logo_url: string
          primary_color: string
          tagline: NonNullable<Json>
          whatsapp: string
          youtube: string
        }
        ComputedFields: never
        Insert: {
          accent_color: string
          announcement: NonNullable<Json>
          brand_name: NonNullable<Json>
          default_lang?: string
          delivery_dhaka?: number
          delivery_outside?: number
          facebook?: string
          hero_video_enabled?: boolean
          hero_video_url?: string
          id?: boolean
          instagram?: string
          logo_url?: string
          primary_color: string
          tagline: NonNullable<Json>
          whatsapp: string
          youtube?: string
        }
        Update: {
          accent_color?: string
          announcement?: NonNullable<Json>
          brand_name?: NonNullable<Json>
          default_lang?: string
          delivery_dhaka?: number
          delivery_outside?: number
          facebook?: string
          hero_video_enabled?: boolean
          hero_video_url?: string
          id?: boolean
          instagram?: string
          logo_url?: string
          primary_color?: string
          tagline?: NonNullable<Json>
          whatsapp?: string
          youtube?: string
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
      apply_catalog_changes: { Args: { _changes: Json }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
