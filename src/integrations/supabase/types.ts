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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          category_id: string | null
          created_at: string
          event_type: string
          id: string
          meta: NonNullable<Json>
          product_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          meta?: NonNullable<Json>
          product_id?: string | null
          variant_id?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          meta?: NonNullable<Json>
          product_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_events_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_events_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          company_name: string | null
          created_at: string
          customer_name: string
          email: string | null
          governorate: string | null
          id: string
          image_url: string | null
          kind: string
          message: string | null
          phone: string
          status: string
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          created_at?: string
          customer_name: string
          email?: string | null
          governorate?: string | null
          id?: string
          image_url?: string | null
          kind?: string
          message?: string | null
          phone: string
          status?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          company_name?: string | null
          created_at?: string
          customer_name?: string
          email?: string | null
          governorate?: string | null
          id?: string
          image_url?: string | null
          kind?: string
          message?: string | null
          phone?: string
          status?: string
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      inquiry_items: {
        Row: {
          created_at: string
          id: string
          inquiry_id: string
          product_id: string | null
          product_label: string | null
          quantity: number
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inquiry_id: string
          product_id?: string | null
          product_label?: string | null
          quantity?: number
          variant_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          inquiry_id?: string
          product_id?: string | null
          product_label?: string | null
          quantity?: number
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inquiry_items_inquiry_id_fkey"
            columns: ["inquiry_id"]
            isOneToOne: false
            referencedRelation: "inquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiry_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_logs: {
        Row: {
          body: string
          created_at: string
          failed_count: number
          id: string
          link: string | null
          sent_by: string | null
          sent_count: number
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          failed_count?: number
          id?: string
          link?: string | null
          sent_by?: string | null
          sent_count?: number
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          failed_count?: number
          id?: string
          link?: string | null
          sent_by?: string | null
          sent_count?: number
          title?: string
        }
        Relationships: []
      }
      product_images: {
        Row: {
          alt_text: string | null
          created_at: string
          id: string
          image_url: string
          is_primary: boolean
          product_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          id?: string
          image_url: string
          is_primary?: boolean
          product_id: string
          sort_order?: number
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          id?: string
          image_url?: string
          is_primary?: boolean
          product_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          active: boolean
          availability: Database["public"]["Enums"]["availability_status"]
          barcode: string | null
          created_at: string
          discount_type: string | null
          discount_value: number | null
          id: string
          is_default: boolean
          old_price: number | null
          packaging: string | null
          price: number
          product_id: string
          sku: string | null
          sort_order: number
          updated_at: string
          weight_unit: string
          weight_value: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          availability?: Database["public"]["Enums"]["availability_status"]
          barcode?: string | null
          created_at?: string
          discount_type?: string | null
          discount_value?: number | null
          id?: string
          is_default?: boolean
          old_price?: number | null
          packaging?: string | null
          price?: number
          product_id: string
          sku?: string | null
          sort_order?: number
          updated_at?: string
          weight_unit?: string
          weight_value: number
        }
        Update: {
          active?: boolean
          availability?: Database["public"]["Enums"]["availability_status"]
          barcode?: string | null
          created_at?: string
          discount_type?: string | null
          discount_value?: number | null
          id?: string
          is_default?: boolean
          old_price?: number | null
          packaging?: string | null
          price?: number
          product_id?: string
          sku?: string | null
          sort_order?: number
          updated_at?: string
          weight_unit?: string
          weight_value?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean
          category_id: string | null
          created_at: string
          description: string | null
          id: string
          ingredients: string | null
          is_best_seller: boolean
          is_featured: boolean
          is_new: boolean
          keywords: string | null
          name: string
          nutrition: string | null
          price_hidden: boolean
          short_description: string | null
          slug: string
          sort_order: number
          specifications: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          ingredients?: string | null
          is_best_seller?: boolean
          is_featured?: boolean
          is_new?: boolean
          keywords?: string | null
          name: string
          nutrition?: string | null
          price_hidden?: boolean
          short_description?: string | null
          slug: string
          sort_order?: number
          specifications?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          active?: boolean
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          ingredients?: string | null
          is_best_seller?: boolean
          is_featured?: boolean
          is_new?: boolean
          keywords?: string | null
          name?: string
          nutrition?: string | null
          price_hidden?: boolean
          short_description?: string | null
          slug?: string
          sort_order?: number
          specifications?: NonNullable<Json>
          updated_at?: string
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
      push_tokens: {
        Row: {
          created_at: string
          id: string
          language: string | null
          last_seen_at: string
          platform: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          language?: string | null
          last_seen_at?: string
          platform?: string
          token: string
        }
        Update: {
          created_at?: string
          id?: string
          language?: string | null
          last_seen_at?: string
          platform?: string
          token?: string
        }
        Relationships: []
      }
      request_limits: {
        Row: {
          expires_at: string
          hits: number
          subject: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          hits?: number
          subject: string
        }
        Update: {
          expires_at?: string
          hits?: number
          subject?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          about_content: string | null
          address: string | null
          company_name: string
          company_name_en: string
          currency: string
          email: string | null
          favicon_url: string | null
          footer_text: string | null
          hero_content: NonNullable<Json>
          id: string
          logo_url: string | null
          phone: string | null
          show_prices: boolean
          social_links: NonNullable<Json>
          stats: NonNullable<Json>
          updated_at: string
          whatsapp: string | null
          working_hours: string | null
        }
        ComputedFields: never
        Insert: {
          about_content?: string | null
          address?: string | null
          company_name?: string
          company_name_en?: string
          currency?: string
          email?: string | null
          favicon_url?: string | null
          footer_text?: string | null
          hero_content?: NonNullable<Json>
          id?: string
          logo_url?: string | null
          phone?: string | null
          show_prices?: boolean
          social_links?: NonNullable<Json>
          stats?: NonNullable<Json>
          updated_at?: string
          whatsapp?: string | null
          working_hours?: string | null
        }
        Update: {
          about_content?: string | null
          address?: string | null
          company_name?: string
          company_name_en?: string
          currency?: string
          email?: string | null
          favicon_url?: string | null
          footer_text?: string | null
          hero_content?: NonNullable<Json>
          id?: string
          logo_url?: string | null
          phone?: string | null
          show_prices?: boolean
          social_links?: NonNullable<Json>
          stats?: NonNullable<Json>
          updated_at?: string
          whatsapp?: string | null
          working_hours?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      consume_request_limit: {
        Args: { p_limit: number; p_seconds: number; p_subject: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "editor" | "user"
      availability_status: "in_stock" | "out_of_stock" | "coming_soon"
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
      app_role: ["admin", "editor", "user"],
      availability_status: ["in_stock", "out_of_stock", "coming_soon"],
    },
  },
} as const
