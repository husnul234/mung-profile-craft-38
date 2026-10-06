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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      affiliate_clicks: {
        Row: {
          affiliate_id: string
          clicked_at: string
          id: string
          ip_address: string | null
          product_id: string | null
          user_agent: string | null
        }
        Insert: {
          affiliate_id: string
          clicked_at?: string
          id?: string
          ip_address?: string | null
          product_id?: string | null
          user_agent?: string | null
        }
        Update: {
          affiliate_id?: string
          clicked_at?: string
          id?: string
          ip_address?: string | null
          product_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_clicks_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliate_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_clicks_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_contest_products: {
        Row: {
          contest_id: string
          id: string
          product_id: string
        }
        Insert: {
          contest_id: string
          id?: string
          product_id: string
        }
        Update: {
          contest_id?: string
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_contest_products_contest_id_fkey"
            columns: ["contest_id"]
            isOneToOne: false
            referencedRelation: "affiliate_contests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_contest_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_contests: {
        Row: {
          created_at: string
          daily_bonus: Json
          description: string | null
          end_date: string
          final_bonus: Json
          id: string
          is_active: boolean
          show_in_member: boolean
          start_date: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          daily_bonus?: Json
          description?: string | null
          end_date: string
          final_bonus?: Json
          id?: string
          is_active?: boolean
          show_in_member?: boolean
          start_date: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          daily_bonus?: Json
          description?: string | null
          end_date?: string
          final_bonus?: Json
          id?: string
          is_active?: boolean
          show_in_member?: boolean
          start_date?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      affiliate_conversions: {
        Row: {
          affiliate_id: string
          approved_at: string | null
          buyer_contact: string | null
          buyer_name: string | null
          commission_amount: number
          commission_percent: number
          created_at: string
          id: string
          notes: string | null
          points: number
          product_id: string
          sale_amount: number
          status: string
        }
        Insert: {
          affiliate_id: string
          approved_at?: string | null
          buyer_contact?: string | null
          buyer_name?: string | null
          commission_amount: number
          commission_percent: number
          created_at?: string
          id?: string
          notes?: string | null
          points?: number
          product_id: string
          sale_amount: number
          status?: string
        }
        Update: {
          affiliate_id?: string
          approved_at?: string | null
          buyer_contact?: string | null
          buyer_name?: string | null
          commission_amount?: number
          commission_percent?: number
          created_at?: string
          id?: string
          notes?: string | null
          points?: number
          product_id?: string
          sale_amount?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_conversions_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliate_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_conversions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_external_links: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean
          label: string
          order_index: number
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          label: string
          order_index?: number
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          label?: string
          order_index?: number
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      affiliate_payouts: {
        Row: {
          affiliate_id: string
          amount: number
          id: string
          method: string | null
          notes: string | null
          paid_at: string
          reference: string | null
        }
        Insert: {
          affiliate_id: string
          amount: number
          id?: string
          method?: string | null
          notes?: string | null
          paid_at?: string
          reference?: string | null
        }
        Update: {
          affiliate_id?: string
          amount?: number
          id?: string
          method?: string | null
          notes?: string | null
          paid_at?: string
          reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_payouts_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliate_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_profiles: {
        Row: {
          bank_account_name: string | null
          bank_account_number: string | null
          bank_name: string | null
          created_at: string
          custom_alias: string | null
          id: string
          referral_code: string
          total_clicks: number
          total_conversions: number
          total_earned: number
          total_paid: number
          user_id: string
        }
        Insert: {
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          created_at?: string
          custom_alias?: string | null
          id?: string
          referral_code: string
          total_clicks?: number
          total_conversions?: number
          total_earned?: number
          total_paid?: number
          user_id: string
        }
        Update: {
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          created_at?: string
          custom_alias?: string | null
          id?: string
          referral_code?: string
          total_clicks?: number
          total_conversions?: number
          total_earned?: number
          total_paid?: number
          user_id?: string
        }
        Relationships: []
      }
      affiliate_settings: {
        Row: {
          commission_percent: number
          cookie_days: number
          id: string
          is_active: boolean
          min_payout: number
          updated_at: string
        }
        Insert: {
          commission_percent?: number
          cookie_days?: number
          id?: string
          is_active?: boolean
          min_payout?: number
          updated_at?: string
        }
        Update: {
          commission_percent?: number
          cookie_days?: number
          id?: string
          is_active?: boolean
          min_payout?: number
          updated_at?: string
        }
        Relationships: []
      }
      analytics_clicks: {
        Row: {
          click_type: string
          clicked_at: string | null
          id: string
          item_id: string | null
          item_title: string | null
          section_name: string
          session_id: string
        }
        Insert: {
          click_type: string
          clicked_at?: string | null
          id?: string
          item_id?: string | null
          item_title?: string | null
          section_name: string
          session_id: string
        }
        Update: {
          click_type?: string
          clicked_at?: string | null
          id?: string
          item_id?: string | null
          item_title?: string | null
          section_name?: string
          session_id?: string
        }
        Relationships: []
      }
      analytics_time_spent: {
        Row: {
          id: string
          item_id: string | null
          recorded_at: string | null
          section_name: string
          session_id: string
          time_seconds: number
        }
        Insert: {
          id?: string
          item_id?: string | null
          recorded_at?: string | null
          section_name: string
          session_id: string
          time_seconds?: number
        }
        Update: {
          id?: string
          item_id?: string | null
          recorded_at?: string | null
          section_name?: string
          session_id?: string
          time_seconds?: number
        }
        Relationships: []
      }
      analytics_views: {
        Row: {
          id: string
          item_id: string | null
          item_title: string | null
          referrer: string | null
          section_name: string
          session_id: string
          user_agent: string | null
          viewed_at: string | null
        }
        Insert: {
          id?: string
          item_id?: string | null
          item_title?: string | null
          referrer?: string | null
          section_name: string
          session_id: string
          user_agent?: string | null
          viewed_at?: string | null
        }
        Update: {
          id?: string
          item_id?: string | null
          item_title?: string | null
          referrer?: string | null
          section_name?: string
          session_id?: string
          user_agent?: string | null
          viewed_at?: string | null
        }
        Relationships: []
      }
      announcements: {
        Row: {
          created_at: string | null
          end_date: string | null
          id: string
          is_active: boolean | null
          message: string
          order_index: number
          start_date: string | null
          title: string
          type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          message: string
          order_index?: number
          start_date?: string | null
          title: string
          type?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          message?: string
          order_index?: number
          start_date?: string | null
          title?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      auto_prompt_logs: {
        Row: {
          attempts: Json | null
          content_type: string | null
          error: string | null
          id: string
          prompt_id: string | null
          run_at: string
          segment: Database["public"]["Enums"]["auto_prompt_segment"] | null
          skill_id: string | null
          status: string
          time_slot: Database["public"]["Enums"]["auto_prompt_time_slot"] | null
          topic: string | null
          used_key_label: string | null
          used_model: string | null
        }
        Insert: {
          attempts?: Json | null
          content_type?: string | null
          error?: string | null
          id?: string
          prompt_id?: string | null
          run_at?: string
          segment?: Database["public"]["Enums"]["auto_prompt_segment"] | null
          skill_id?: string | null
          status: string
          time_slot?:
            | Database["public"]["Enums"]["auto_prompt_time_slot"]
            | null
          topic?: string | null
          used_key_label?: string | null
          used_model?: string | null
        }
        Update: {
          attempts?: Json | null
          content_type?: string | null
          error?: string | null
          id?: string
          prompt_id?: string | null
          run_at?: string
          segment?: Database["public"]["Enums"]["auto_prompt_segment"] | null
          skill_id?: string | null
          status?: string
          time_slot?:
            | Database["public"]["Enums"]["auto_prompt_time_slot"]
            | null
          topic?: string | null
          used_key_label?: string | null
          used_model?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auto_prompt_logs_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "claude_skills"
            referencedColumns: ["id"]
          },
        ]
      }
      auto_prompt_topics: {
        Row: {
          content_type: string
          created_at: string
          id: string
          is_active: boolean
          last_used_at: string | null
          segment: Database["public"]["Enums"]["auto_prompt_segment"]
          time_slot: Database["public"]["Enums"]["auto_prompt_time_slot"] | null
          topic: string
          updated_at: string
        }
        Insert: {
          content_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          last_used_at?: string | null
          segment: Database["public"]["Enums"]["auto_prompt_segment"]
          time_slot?:
            | Database["public"]["Enums"]["auto_prompt_time_slot"]
            | null
          topic: string
          updated_at?: string
        }
        Update: {
          content_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          last_used_at?: string | null
          segment?: Database["public"]["Enums"]["auto_prompt_segment"]
          time_slot?:
            | Database["public"]["Enums"]["auto_prompt_time_slot"]
            | null
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      bonus_bundle_items: {
        Row: {
          bundle_id: string
          custom_link: string | null
          discount_code: string | null
          discount_percent: number
          id: string
          order_index: number
          source_id: string
          source_type: string
        }
        Insert: {
          bundle_id: string
          custom_link?: string | null
          discount_code?: string | null
          discount_percent?: number
          id?: string
          order_index?: number
          source_id: string
          source_type: string
        }
        Update: {
          bundle_id?: string
          custom_link?: string | null
          discount_code?: string | null
          discount_percent?: number
          id?: string
          order_index?: number
          source_id?: string
          source_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "bonus_bundle_items_bundle_id_fkey"
            columns: ["bundle_id"]
            isOneToOne: false
            referencedRelation: "bonus_bundles"
            referencedColumns: ["id"]
          },
        ]
      }
      bonus_bundle_members: {
        Row: {
          bundle_id: string
          created_at: string
          id: string
          member_id: string
        }
        Insert: {
          bundle_id: string
          created_at?: string
          id?: string
          member_id: string
        }
        Update: {
          bundle_id?: string
          created_at?: string
          id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bonus_bundle_members_bundle_id_fkey"
            columns: ["bundle_id"]
            isOneToOne: false
            referencedRelation: "bonus_bundles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bonus_bundle_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "member_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bonus_bundles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      bonus_text_contents: {
        Row: {
          bonus_id: string
          bonus_type: string
          content: string
          created_at: string
          id: string
          order_index: number
          title: string
        }
        Insert: {
          bonus_id: string
          bonus_type: string
          content: string
          created_at?: string
          id?: string
          order_index?: number
          title: string
        }
        Update: {
          bonus_id?: string
          bonus_type?: string
          content?: string
          created_at?: string
          id?: string
          order_index?: number
          title?: string
        }
        Relationships: []
      }
      claude_skills: {
        Row: {
          category_id: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          is_auto_generated: boolean
          order_index: number
          segment: string | null
          skill_content: string
          status: string
          tags: string[]
          title: string
          updated_at: string
          use_case: string | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_auto_generated?: boolean
          order_index?: number
          segment?: string | null
          skill_content: string
          status?: string
          tags?: string[]
          title: string
          updated_at?: string
          use_case?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_auto_generated?: boolean
          order_index?: number
          segment?: string | null
          skill_content?: string
          status?: string
          tags?: string[]
          title?: string
          updated_at?: string
          use_case?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "claude_skills_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "prompt_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      content_blocks: {
        Row: {
          content: Json
          created_at: string | null
          id: string
          is_active: boolean | null
          layout_style: string
          order_index: number
          position: string | null
          title: string
          type: string
          updated_at: string | null
        }
        Insert: {
          content?: Json
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          layout_style?: string
          order_index?: number
          position?: string | null
          title: string
          type: string
          updated_at?: string | null
        }
        Update: {
          content?: Json
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          layout_style?: string
          order_index?: number
          position?: string | null
          title?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      custom_gpts: {
        Row: {
          access_tier: Database["public"]["Enums"]["prompt_access_tier"]
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          order_index: number
          title: string
          updated_at: string | null
          url: string
        }
        Insert: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"]
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          order_index?: number
          title: string
          updated_at?: string | null
          url: string
        }
        Update: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"]
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          order_index?: number
          title?: string
          updated_at?: string | null
          url?: string
        }
        Relationships: []
      }
      free_apps: {
        Row: {
          access_tier: Database["public"]["Enums"]["prompt_access_tier"]
          access_url: string | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          order_index: number
          price: number | null
          pricing_type: string
          title: string
          updated_at: string | null
          url: string
        }
        Insert: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"]
          access_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          order_index?: number
          price?: number | null
          pricing_type?: string
          title: string
          updated_at?: string | null
          url: string
        }
        Update: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"]
          access_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          order_index?: number
          price?: number | null
          pricing_type?: string
          title?: string
          updated_at?: string | null
          url?: string
        }
        Relationships: []
      }
      free_resources: {
        Row: {
          created_at: string | null
          id: string
          image_url: string
          is_active: boolean | null
          link: string
          order_index: number
          title: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          image_url: string
          is_active?: boolean | null
          link: string
          order_index?: number
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          image_url?: string
          is_active?: boolean | null
          link?: string
          order_index?: number
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      gemini_api_keys: {
        Row: {
          api_key: string
          created_at: string
          id: string
          is_active: boolean
          label: string
          last_error: string | null
          last_used_at: string | null
          last_used_model: string | null
          order_index: number
          sticky_date: string | null
          sticky_key_idx: number | null
          sticky_model_idx: number | null
          updated_at: string
        }
        Insert: {
          api_key: string
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          last_error?: string | null
          last_used_at?: string | null
          last_used_model?: string | null
          order_index?: number
          sticky_date?: string | null
          sticky_key_idx?: number | null
          sticky_model_idx?: number | null
          updated_at?: string
        }
        Update: {
          api_key?: string
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          last_error?: string | null
          last_used_at?: string | null
          last_used_model?: string | null
          order_index?: number
          sticky_date?: string | null
          sticky_key_idx?: number | null
          sticky_model_idx?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      html_page_tier_limits: {
        Row: {
          max_pages: number | null
          tier: Database["public"]["Enums"]["member_tier"]
          updated_at: string
        }
        Insert: {
          max_pages?: number | null
          tier: Database["public"]["Enums"]["member_tier"]
          updated_at?: string
        }
        Update: {
          max_pages?: number | null
          tier?: Database["public"]["Enums"]["member_tier"]
          updated_at?: string
        }
        Relationships: []
      }
      layout_preferences: {
        Row: {
          id: string
          preference_key: string
          preference_value: Json
          updated_at: string | null
        }
        Insert: {
          id?: string
          preference_key: string
          preference_value?: Json
          updated_at?: string | null
        }
        Update: {
          id?: string
          preference_key?: string
          preference_value?: Json
          updated_at?: string | null
        }
        Relationships: []
      }
      lms_courses: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          order_index: number
          sale_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          order_index?: number
          sale_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          order_index?: number
          sale_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      lms_enrollments: {
        Row: {
          course_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lms_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "lms_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      lms_lessons: {
        Row: {
          content: string | null
          content_type: string
          course_id: string
          created_at: string
          id: string
          is_active: boolean
          module_id: string | null
          order_index: number
          parent_lesson_id: string | null
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          content?: string | null
          content_type?: string
          course_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          module_id?: string | null
          order_index?: number
          parent_lesson_id?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          content?: string | null
          content_type?: string
          course_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          module_id?: string | null
          order_index?: number
          parent_lesson_id?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lms_lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "lms_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lms_lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "lms_modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lms_lessons_parent_lesson_id_fkey"
            columns: ["parent_lesson_id"]
            isOneToOne: false
            referencedRelation: "lms_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lms_modules: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          order_index: number
          title: string
          updated_at: string
        }
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lms_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "lms_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      member_bonuses: {
        Row: {
          created_at: string
          custom_link: string | null
          discount_code: string | null
          discount_percent: number
          id: string
          is_active: boolean
          min_tier: Database["public"]["Enums"]["member_tier"]
          order_index: number
          source_id: string
          source_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          custom_link?: string | null
          discount_code?: string | null
          discount_percent?: number
          id?: string
          is_active?: boolean
          min_tier?: Database["public"]["Enums"]["member_tier"]
          order_index?: number
          source_id: string
          source_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          custom_link?: string | null
          discount_code?: string | null
          discount_percent?: number
          id?: string
          is_active?: boolean
          min_tier?: Database["public"]["Enums"]["member_tier"]
          order_index?: number
          source_id?: string
          source_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      member_html_pages: {
        Row: {
          created_at: string
          html_content: string
          id: string
          is_published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
          user_id: string
          view_count: number
        }
        Insert: {
          created_at?: string
          html_content?: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug: string
          title?: string
          updated_at?: string
          user_id: string
          view_count?: number
        }
        Update: {
          created_at?: string
          html_content?: string
          id?: string
          is_published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
          user_id?: string
          view_count?: number
        }
        Relationships: []
      }
      member_profiles: {
        Row: {
          access_mode: string
          auto_downgraded_at: string | null
          created_at: string
          full_name: string
          id: string
          is_approved: boolean
          previous_tier: Database["public"]["Enums"]["member_tier"] | null
          subscription_expires_at: string | null
          subscription_started_at: string | null
          subscription_status: string
          tier: Database["public"]["Enums"]["member_tier"]
          updated_at: string
          user_id: string
          whatsapp: string | null
        }
        Insert: {
          access_mode?: string
          auto_downgraded_at?: string | null
          created_at?: string
          full_name: string
          id?: string
          is_approved?: boolean
          previous_tier?: Database["public"]["Enums"]["member_tier"] | null
          subscription_expires_at?: string | null
          subscription_started_at?: string | null
          subscription_status?: string
          tier?: Database["public"]["Enums"]["member_tier"]
          updated_at?: string
          user_id: string
          whatsapp?: string | null
        }
        Update: {
          access_mode?: string
          auto_downgraded_at?: string | null
          created_at?: string
          full_name?: string
          id?: string
          is_approved?: boolean
          previous_tier?: Database["public"]["Enums"]["member_tier"] | null
          subscription_expires_at?: string | null
          subscription_started_at?: string | null
          subscription_status?: string
          tier?: Database["public"]["Enums"]["member_tier"]
          updated_at?: string
          user_id?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      other_resources: {
        Row: {
          access_tier: Database["public"]["Enums"]["prompt_access_tier"]
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          order_index: number
          title: string
          updated_at: string | null
          url: string
        }
        Insert: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"]
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          order_index?: number
          title: string
          updated_at?: string | null
          url: string
        }
        Update: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"]
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          order_index?: number
          title?: string
          updated_at?: string | null
          url?: string
        }
        Relationships: []
      }
      portfolios: {
        Row: {
          category: string
          client_name: string | null
          content: string | null
          created_at: string | null
          description: string | null
          gallery: string[] | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_featured: boolean | null
          order_index: number
          role: string | null
          slug: string | null
          tags: string[] | null
          timeline: string | null
          title: string
          type: string
          updated_at: string | null
          url: string | null
        }
        Insert: {
          category?: string
          client_name?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          gallery?: string[] | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          order_index?: number
          role?: string | null
          slug?: string | null
          tags?: string[] | null
          timeline?: string | null
          title: string
          type?: string
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          category?: string
          client_name?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          gallery?: string[] | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          order_index?: number
          role?: string | null
          slug?: string | null
          tags?: string[] | null
          timeline?: string | null
          title?: string
          type?: string
          updated_at?: string | null
          url?: string | null
        }
        Relationships: []
      }
      private_class_assignment_reviews: {
        Row: {
          assignment_id: string
          decision: string
          feedback: string | null
          id: string
          reviewed_at: string
          score: number | null
          submission_id: string | null
        }
        Insert: {
          assignment_id: string
          decision: string
          feedback?: string | null
          id?: string
          reviewed_at?: string
          score?: number | null
          submission_id?: string | null
        }
        Update: {
          assignment_id?: string
          decision?: string
          feedback?: string | null
          id?: string
          reviewed_at?: string
          score?: number | null
          submission_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "private_class_assignment_reviews_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "private_class_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_class_assignment_reviews_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "private_class_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      private_class_assignments: {
        Row: {
          created_at: string
          deadline: string | null
          description: string | null
          enrollment_id: string
          id: string
          instructions_url: string | null
          max_score: number
          slot_id: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deadline?: string | null
          description?: string | null
          enrollment_id: string
          id?: string
          instructions_url?: string | null
          max_score?: number
          slot_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deadline?: string | null
          description?: string | null
          enrollment_id?: string
          id?: string
          instructions_url?: string | null
          max_score?: number
          slot_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "private_class_assignments_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "private_class_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_class_assignments_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "member_private_class_schedule"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_class_assignments_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "private_class_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      private_class_enrollments: {
        Row: {
          enrolled_at: string
          id: string
          member_id: string
          notes: string | null
          program_id: string
          sessions_remaining: number
          status: string
          updated_at: string
        }
        Insert: {
          enrolled_at?: string
          id?: string
          member_id: string
          notes?: string | null
          program_id: string
          sessions_remaining?: number
          status?: string
          updated_at?: string
        }
        Update: {
          enrolled_at?: string
          id?: string
          member_id?: string
          notes?: string | null
          program_id?: string
          sessions_remaining?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "private_class_enrollments_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "member_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_class_enrollments_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "private_class_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      private_class_program_materials: {
        Row: {
          content: string | null
          created_at: string
          description: string | null
          external_url: string | null
          file_url: string | null
          id: string
          is_active: boolean
          material_type: string
          order_index: number
          program_id: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          description?: string | null
          external_url?: string | null
          file_url?: string | null
          id?: string
          is_active?: boolean
          material_type?: string
          order_index?: number
          program_id: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          created_at?: string
          description?: string | null
          external_url?: string | null
          file_url?: string | null
          id?: string
          is_active?: boolean
          material_type?: string
          order_index?: number
          program_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "private_class_program_materials_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "private_class_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      private_class_programs: {
        Row: {
          created_at: string
          description: string | null
          duration_minutes: number
          id: string
          image_url: string | null
          is_active: boolean
          order_index: number
          price: number | null
          title: string
          total_sessions: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          order_index?: number
          price?: number | null
          title: string
          total_sessions?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          duration_minutes?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          order_index?: number
          price?: number | null
          title?: string
          total_sessions?: number
          updated_at?: string
        }
        Relationships: []
      }
      private_class_slot_materials: {
        Row: {
          content: string | null
          created_at: string
          external_url: string | null
          file_url: string | null
          id: string
          material_type: string
          order_index: number
          slot_id: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          external_url?: string | null
          file_url?: string | null
          id?: string
          material_type?: string
          order_index?: number
          slot_id: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          created_at?: string
          external_url?: string | null
          file_url?: string | null
          id?: string
          material_type?: string
          order_index?: number
          slot_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "private_class_slot_materials_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "member_private_class_schedule"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_class_slot_materials_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "private_class_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      private_class_slots: {
        Row: {
          created_at: string
          end_time: string
          enrollment_id: string | null
          id: string
          materials_url: string | null
          meet_link: string | null
          notes: string | null
          program_id: string | null
          session_number: number | null
          start_time: string
          status: string
          student_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_time: string
          enrollment_id?: string | null
          id?: string
          materials_url?: string | null
          meet_link?: string | null
          notes?: string | null
          program_id?: string | null
          session_number?: number | null
          start_time: string
          status?: string
          student_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_time?: string
          enrollment_id?: string | null
          id?: string
          materials_url?: string | null
          meet_link?: string | null
          notes?: string | null
          program_id?: string | null
          session_number?: number | null
          start_time?: string
          status?: string
          student_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "private_class_slots_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "private_class_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_class_slots_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "private_class_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_class_slots_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "member_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      private_class_submissions: {
        Row: {
          assignment_id: string
          content: string | null
          external_url: string | null
          file_url: string | null
          id: string
          submission_type: string
          submitted_at: string
          version: number
        }
        Insert: {
          assignment_id: string
          content?: string | null
          external_url?: string | null
          file_url?: string | null
          id?: string
          submission_type?: string
          submitted_at?: string
          version?: number
        }
        Update: {
          assignment_id?: string
          content?: string | null
          external_url?: string | null
          file_url?: string | null
          id?: string
          submission_type?: string
          submitted_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "private_class_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "private_class_assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      product_commissions: {
        Row: {
          commission_percent: number
          created_at: string
          id: string
          product_id: string
        }
        Insert: {
          commission_percent: number
          created_at?: string
          id?: string
          product_id: string
        }
        Update: {
          commission_percent?: number
          created_at?: string
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_commissions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          button_color: string | null
          button_icon: string | null
          button_text: string | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string
          is_active: boolean | null
          link: string
          order_index: number
          original_price: number | null
          price: number | null
          title: string
          updated_at: string | null
        }
        Insert: {
          button_color?: string | null
          button_icon?: string | null
          button_text?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url: string
          is_active?: boolean | null
          link: string
          order_index?: number
          original_price?: number | null
          price?: number | null
          title: string
          updated_at?: string | null
        }
        Update: {
          button_color?: string | null
          button_icon?: string | null
          button_text?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string
          is_active?: boolean | null
          link?: string
          order_index?: number
          original_price?: number | null
          price?: number | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles_config: {
        Row: {
          avatar_url: string | null
          facebook: string | null
          id: string
          instagram: string | null
          name: string
          shop_link: string | null
          threads: string | null
          title: string
          updated_at: string | null
          whatsapp: string | null
          youtube: string | null
        }
        Insert: {
          avatar_url?: string | null
          facebook?: string | null
          id?: string
          instagram?: string | null
          name: string
          shop_link?: string | null
          threads?: string | null
          title: string
          updated_at?: string | null
          whatsapp?: string | null
          youtube?: string | null
        }
        Update: {
          avatar_url?: string | null
          facebook?: string | null
          id?: string
          instagram?: string | null
          name?: string
          shop_link?: string | null
          threads?: string | null
          title?: string
          updated_at?: string | null
          whatsapp?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      promo_material_files: {
        Row: {
          caption: string | null
          content: string | null
          created_at: string
          file_name: string
          file_type: string
          file_url: string
          id: string
          material_id: string
          order_index: number
        }
        Insert: {
          caption?: string | null
          content?: string | null
          created_at?: string
          file_name: string
          file_type?: string
          file_url: string
          id?: string
          material_id: string
          order_index?: number
        }
        Update: {
          caption?: string | null
          content?: string | null
          created_at?: string
          file_name?: string
          file_type?: string
          file_url?: string
          id?: string
          material_id?: string
          order_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "promo_material_files_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "promo_materials"
            referencedColumns: ["id"]
          },
        ]
      }
      promo_materials: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          min_tier: Database["public"]["Enums"]["member_tier"]
          order_index: number
          product_id: string | null
          title: string
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          min_tier?: Database["public"]["Enums"]["member_tier"]
          order_index?: number
          product_id?: string | null
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          min_tier?: Database["public"]["Enums"]["member_tier"]
          order_index?: number
          product_id?: string | null
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "promo_materials_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      prompt_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          order_index: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          order_index?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          order_index?: number
        }
        Relationships: []
      }
      prompt_payloads: {
        Row: {
          content: string
          prompt_id: string
          sections: Json | null
          updated_at: string
        }
        Insert: {
          content?: string
          prompt_id: string
          sections?: Json | null
          updated_at?: string
        }
        Update: {
          content?: string
          prompt_id?: string
          sections?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prompt_payloads_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: true
            referencedRelation: "prompt_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prompt_payloads_prompt_id_fkey"
            columns: ["prompt_id"]
            isOneToOne: true
            referencedRelation: "prompts"
            referencedColumns: ["id"]
          },
        ]
      }
      prompts: {
        Row: {
          access_tier: Database["public"]["Enums"]["prompt_access_tier"]
          category_id: string | null
          content: string
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          is_auto_generated: boolean
          order_index: number
          preview_type: string
          preview_url: string | null
          sections: Json | null
          status: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"]
          category_id?: string | null
          content: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_auto_generated?: boolean
          order_index?: number
          preview_type?: string
          preview_url?: string | null
          sections?: Json | null
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"]
          category_id?: string | null
          content?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_auto_generated?: boolean
          order_index?: number
          preview_type?: string
          preview_url?: string | null
          sections?: Json | null
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prompts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "prompt_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      section_passwords: {
        Row: {
          description: string | null
          id: string
          password: string
          section_name: string
          updated_at: string | null
        }
        Insert: {
          description?: string | null
          id?: string
          password: string
          section_name: string
          updated_at?: string | null
        }
        Update: {
          description?: string | null
          id?: string
          password?: string
          section_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      service_items: {
        Row: {
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          link: string | null
          order_index: number
          title: string
          type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          link?: string | null
          order_index?: number
          title: string
          type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          link?: string | null
          order_index?: number
          title?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      social_proof_settings: {
        Row: {
          description: string
          duration_ms: number
          id: string
          initial_delay_seconds: number
          is_active: boolean
          max_interval_seconds: number
          message_template: string
          min_interval_seconds: number
          names: string[]
          products: string[]
          show_on_landing: boolean
          show_on_member: boolean
          updated_at: string
        }
        Insert: {
          description?: string
          duration_ms?: number
          id?: string
          initial_delay_seconds?: number
          is_active?: boolean
          max_interval_seconds?: number
          message_template?: string
          min_interval_seconds?: number
          names?: string[]
          products?: string[]
          show_on_landing?: boolean
          show_on_member?: boolean
          updated_at?: string
        }
        Update: {
          description?: string
          duration_ms?: number
          id?: string
          initial_delay_seconds?: number
          is_active?: boolean
          max_interval_seconds?: number
          message_template?: string
          min_interval_seconds?: number
          names?: string[]
          products?: string[]
          show_on_landing?: boolean
          show_on_member?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      subscription_legacy_grants: {
        Row: {
          created_at: string
          granted_expires_at: string
          member_id: string
          note: string | null
          tier: Database["public"]["Enums"]["member_tier"]
        }
        Insert: {
          created_at?: string
          granted_expires_at: string
          member_id: string
          note?: string | null
          tier: Database["public"]["Enums"]["member_tier"]
        }
        Update: {
          created_at?: string
          granted_expires_at?: string
          member_id?: string
          note?: string | null
          tier?: Database["public"]["Enums"]["member_tier"]
        }
        Relationships: [
          {
            foreignKeyName: "subscription_legacy_grants_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "member_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          created_at: string
          display_order: number
          duration_months: number
          id: string
          is_active: boolean
          label: string | null
          price: number
          tier: Database["public"]["Enums"]["member_tier"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          duration_months: number
          id?: string
          is_active?: boolean
          label?: string | null
          price?: number
          tier: Database["public"]["Enums"]["member_tier"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          duration_months?: number
          id?: string
          is_active?: boolean
          label?: string | null
          price?: number
          tier?: Database["public"]["Enums"]["member_tier"]
          updated_at?: string
        }
        Relationships: []
      }
      subscription_transactions: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          currency: string
          duration_months: number
          expires_at: string | null
          id: string
          member_id: string
          notes: string | null
          paid_at: string | null
          payment_method: string
          payment_reference: string | null
          starts_at: string | null
          status: string
          tier: Database["public"]["Enums"]["member_tier"]
          updated_at: string
          user_id: string
        }
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          duration_months: number
          expires_at?: string | null
          id?: string
          member_id: string
          notes?: string | null
          paid_at?: string | null
          payment_method?: string
          payment_reference?: string | null
          starts_at?: string | null
          status?: string
          tier: Database["public"]["Enums"]["member_tier"]
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          currency?: string
          duration_months?: number
          expires_at?: string | null
          id?: string
          member_id?: string
          notes?: string | null
          paid_at?: string | null
          payment_method?: string
          payment_reference?: string | null
          starts_at?: string | null
          status?: string
          tier?: Database["public"]["Enums"]["member_tier"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_transactions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "member_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tools: {
        Row: {
          category: string
          content: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          link: string | null
          order_index: number
          title: string
          type: string
          updated_at: string | null
        }
        Insert: {
          category: string
          content?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          link?: string | null
          order_index?: number
          title: string
          type: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          content?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          link?: string | null
          order_index?: number
          title?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      tutorials: {
        Row: {
          access_tier: Database["public"]["Enums"]["prompt_access_tier"]
          created_at: string | null
          duration: string | null
          id: string
          is_active: boolean | null
          order_index: number | null
          platform: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
          url: string
        }
        Insert: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"]
          created_at?: string | null
          duration?: string | null
          id?: string
          is_active?: boolean | null
          order_index?: number | null
          platform?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
          url: string
        }
        Update: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"]
          created_at?: string | null
          duration?: string | null
          id?: string
          is_active?: boolean | null
          order_index?: number | null
          platform?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
          url?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      workshop_items: {
        Row: {
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_locked: boolean | null
          order_index: number
          password: string | null
          title: string
          type: string
          updated_at: string | null
          url: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_locked?: boolean | null
          order_index?: number
          password?: string | null
          title: string
          type: string
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_locked?: boolean | null
          order_index?: number
          password?: string | null
          title?: string
          type?: string
          updated_at?: string | null
          url?: string | null
        }
        Relationships: []
      }
      workshops: {
        Row: {
          button_text: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          link: string | null
          order_index: number
          title: string
          updated_at: string
        }
        Insert: {
          button_text?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          link?: string | null
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          button_text?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          link?: string | null
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      member_private_class_schedule: {
        Row: {
          end_time: string | null
          id: string | null
          program_id: string | null
          program_title: string | null
          start_time: string | null
          status: string | null
        }
        Relationships: [
          {
            foreignKeyName: "private_class_slots_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "private_class_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      member_private_class_summary: {
        Row: {
          active_programs: number | null
          completed_sessions: number | null
          sessions_remaining: number | null
          upcoming_sessions: number | null
          user_id: string | null
        }
        Relationships: []
      }
      prompt_catalog: {
        Row: {
          access_tier: Database["public"]["Enums"]["prompt_access_tier"] | null
          category_id: string | null
          created_at: string | null
          description: string | null
          id: string | null
          image_url: string | null
          is_active: boolean | null
          is_auto_generated: boolean | null
          order_index: number | null
          preview_type: string | null
          preview_url: string | null
          status: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"] | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          is_auto_generated?: boolean | null
          order_index?: number | null
          preview_type?: string | null
          preview_url?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          access_tier?: Database["public"]["Enums"]["prompt_access_tier"] | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          is_auto_generated?: boolean | null
          order_index?: number | null
          preview_type?: string | null
          preview_url?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prompts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "prompt_categories"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      admin_delete_prompt: { Args: { p_id: string }; Returns: undefined }
      admin_list_members_with_email: {
        Args: never
        Returns: {
          access_mode: string
          email: string
          full_name: string
          is_approved: boolean
          member_id: string
          subscription_expires_at: string
          subscription_started_at: string
          subscription_status: string
          tier: Database["public"]["Enums"]["member_tier"]
          user_id: string
          whatsapp: string
        }[]
      }
      admin_list_prompts: {
        Args: never
        Returns: {
          access_tier: Database["public"]["Enums"]["prompt_access_tier"]
          category_id: string
          content: string
          created_at: string
          description: string
          id: string
          image_url: string
          is_active: boolean
          is_auto_generated: boolean
          order_index: number
          preview_type: string
          preview_url: string
          sections: Json
          status: string
          tags: string[]
          title: string
          updated_at: string
        }[]
      }
      admin_revoke_member_subscription: {
        Args: { p_member_id: string }
        Returns: undefined
      }
      admin_set_member_approved: {
        Args: { p_is_approved: boolean; p_member_id: string }
        Returns: undefined
      }
      admin_set_member_permanent: {
        Args: {
          p_member_id: string
          p_tier: Database["public"]["Enums"]["member_tier"]
        }
        Returns: undefined
      }
      admin_set_member_subscription: {
        Args: {
          p_expires_at: string
          p_member_id: string
          p_tier: Database["public"]["Enums"]["member_tier"]
        }
        Returns: undefined
      }
      admin_update_member_contact: {
        Args: { p_full_name: string; p_member_id: string; p_whatsapp: string }
        Returns: undefined
      }
      admin_upsert_prompt: {
        Args: {
          p_access_tier: Database["public"]["Enums"]["prompt_access_tier"]
          p_category_id: string
          p_content: string
          p_description: string
          p_id: string
          p_image_url: string
          p_is_active: boolean
          p_order_index: number
          p_preview_type: string
          p_preview_url: string
          p_sections: Json
          p_status: string
          p_tags: string[]
          p_title: string
        }
        Returns: string
      }
      effective_member_tier: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["member_tier"]
      }
      evaluate_resource_access: {
        Args: {
          p_required_tier: Database["public"]["Enums"]["prompt_access_tier"]
        }
        Returns: {
          effective_level: string
          granted: boolean
          reason: string
        }[]
      }
      expire_subscriptions: { Args: never; Returns: number }
      generate_referral_code: { Args: never; Returns: string }
      get_contest_leaderboard: {
        Args: { p_contest_id: string }
        Returns: {
          affiliate_id: string
          name: string
          rank: number
          total_points: number
        }[]
      }
      get_enrollment_progress: {
        Args: { _enrollment_id: string }
        Returns: {
          accepted: number
          percent: number
          total: number
        }[]
      }
      get_member_tier: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["member_tier"]
      }
      get_prompt_access: {
        Args: { p_prompt_id: string }
        Returns: {
          content: string
          granted: boolean
          reason: string
          sections: Json
        }[]
      }
      is_admin: { Args: { user_id: string }; Returns: boolean }
      recalc_affiliate_counters: {
        Args: { _affiliate_id: string }
        Returns: undefined
      }
      tier_gte: {
        Args: {
          _required_tier: Database["public"]["Enums"]["member_tier"]
          _user_tier: Database["public"]["Enums"]["member_tier"]
        }
        Returns: boolean
      }
      update_my_profile: {
        Args: { p_full_name: string; p_whatsapp: string }
        Returns: {
          full_name: string
          whatsapp: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
      auto_prompt_segment:
        | "guru"
        | "content_creator"
        | "digital_product_creator"
        | "image_creator"
      auto_prompt_time_slot: "pagi" | "siang" | "sore"
      member_tier: "free" | "premium" | "vip"
      prompt_access_tier: "public" | "free" | "premium" | "vip"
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
      app_role: ["admin", "user"],
      auto_prompt_segment: [
        "guru",
        "content_creator",
        "digital_product_creator",
        "image_creator",
      ],
      auto_prompt_time_slot: ["pagi", "siang", "sore"],
      member_tier: ["free", "premium", "vip"],
      prompt_access_tier: ["public", "free", "premium", "vip"],
    },
  },
} as const
