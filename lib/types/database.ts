// Database types — manual definition matching migration schema
// Replace with Supabase-generated types via: bun run supabase:typegen

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AcademicLevel = "s1" | "s2" | "s3" | "dosen" | "peneliti";
export type UserRole = "admin" | "user";
export type WorkStatus = "draft" | "submitted" | "revision" | "approved" | "rejected" | "published";
export type WorkType =
  | "website"
  | "aplikasi"
  | "jurnal"
  | "modul"
  | "media_pembelajaran"
  | "poster"
  | "skripsi"
  | "tesis"
  | "disertasi"
  | "lainnya";
export type FileType = "pdf" | "poster" | "hki" | "other";
export type NotificationType = "review_result" | "system" | "submission";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          avatar_url: string | null;
          bio: string | null;
          institution: string | null;
          study_program: string | null;
          academic_level: AcademicLevel | null;
          research_interests: string | null;
          email: string | null;
          linkedin_url: string | null;
          orcid_url: string | null;
          google_scholar_url: string | null;
          sinta_url: string | null;
          cv_file_path: string | null;
          role: UserRole;
          is_public: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id: string;
          full_name?: string;
          avatar_url?: string | null;
          bio?: string | null;
          institution?: string | null;
          study_program?: string | null;
          academic_level?: AcademicLevel | null;
          research_interests?: string | null;
          email?: string | null;
          linkedin_url?: string | null;
          orcid_url?: string | null;
          google_scholar_url?: string | null;
          sinta_url?: string | null;
          cv_file_path?: string | null;
          role?: UserRole;
          is_public?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          full_name?: string;
          avatar_url?: string | null;
          bio?: string | null;
          institution?: string | null;
          study_program?: string | null;
          academic_level?: AcademicLevel | null;
          research_interests?: string | null;
          email?: string | null;
          linkedin_url?: string | null;
          orcid_url?: string | null;
          google_scholar_url?: string | null;
          sinta_url?: string | null;
          cv_file_path?: string | null;
          role?: UserRole;
          is_public?: boolean;
          is_active?: boolean;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          sort_order?: number;
          is_active?: boolean;
        };
        Relationships: [];
      };
      tags: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      works: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          abstract: string | null;
          category_id: string | null;
          work_type: WorkType;
          year: number | null;
          status: WorkStatus;
          is_public: boolean;
          public_slug: string | null;
          view_count: number;
          doi: string | null;
          license: string | null;
          advisor: string | null;
          affiliation: string | null;
          created_at: string;
          updated_at: string;
          submitted_at: string | null;
          published_at: string | null;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          abstract?: string | null;
          category_id?: string | null;
          work_type?: WorkType;
          year?: number | null;
          status?: WorkStatus;
          is_public?: boolean;
          public_slug?: string | null;
          view_count?: number;
          doi?: string | null;
          license?: string | null;
          advisor?: string | null;
          affiliation?: string | null;
          created_at?: string;
          updated_at?: string;
          submitted_at?: string | null;
          published_at?: string | null;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          abstract?: string | null;
          category_id?: string | null;
          work_type?: WorkType;
          year?: number | null;
          status?: WorkStatus;
          is_public?: boolean;
          public_slug?: string | null;
          view_count?: number;
          doi?: string | null;
          license?: string | null;
          advisor?: string | null;
          affiliation?: string | null;
          updated_at?: string;
          submitted_at?: string | null;
          published_at?: string | null;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "works_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "works_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      work_files: {
        Row: {
          id: string;
          work_id: string;
          file_type: FileType;
          file_path: string;
          file_name: string;
          mime_type: string;
          file_size: number;
          version_note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          work_id: string;
          file_type?: FileType;
          file_path: string;
          file_name: string;
          mime_type: string;
          file_size?: number;
          version_note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          work_id?: string;
          file_type?: FileType;
          file_path?: string;
          file_name?: string;
          mime_type?: string;
          file_size?: number;
          version_note?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "work_files_work_id_fkey";
            columns: ["work_id"];
            isOneToOne: false;
            referencedRelation: "works";
            referencedColumns: ["id"];
          },
        ];
      };
      work_links: {
        Row: {
          id: string;
          work_id: string;
          url: string;
          label: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          work_id: string;
          url: string;
          label?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          work_id?: string;
          url?: string;
          label?: string;
        };
        Relationships: [
          {
            foreignKeyName: "work_links_work_id_fkey";
            columns: ["work_id"];
            isOneToOne: false;
            referencedRelation: "works";
            referencedColumns: ["id"];
          },
        ];
      };
      work_tags: {
        Row: {
          work_id: string;
          tag_id: string;
        };
        Insert: {
          work_id: string;
          tag_id: string;
        };
        Update: {
          work_id?: string;
          tag_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "work_tags_work_id_fkey";
            columns: ["work_id"];
            isOneToOne: false;
            referencedRelation: "works";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "work_tags_tag_id_fkey";
            columns: ["tag_id"];
            isOneToOne: false;
            referencedRelation: "tags";
            referencedColumns: ["id"];
          },
        ];
      };
      review_logs: {
        Row: {
          id: string;
          work_id: string;
          reviewer_id: string;
          old_status: WorkStatus | null;
          new_status: WorkStatus;
          feedback: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          work_id: string;
          reviewer_id: string;
          old_status?: WorkStatus | null;
          new_status: WorkStatus;
          feedback?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          work_id?: string;
          reviewer_id?: string;
          old_status?: WorkStatus | null;
          new_status?: WorkStatus;
          feedback?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "review_logs_work_id_fkey";
            columns: ["work_id"];
            isOneToOne: false;
            referencedRelation: "works";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "review_logs_reviewer_id_fkey";
            columns: ["reviewer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: NotificationType;
          title: string;
          message: string | null;
          link: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type?: NotificationType;
          title: string;
          message?: string | null;
          link?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: NotificationType;
          title?: string;
          message?: string | null;
          link?: string | null;
          is_read?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_logs: {
        Row: {
          id: string;
          actor_id: string;
          action: string;
          entity_type: string;
          entity_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id: string;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          actor_id?: string;
          action?: string;
          entity_type?: string;
          entity_id?: string | null;
          metadata?: Json;
        };
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      owns_work: {
        Args: { work_uuid: string };
        Returns: boolean;
      };
    };
    Enums: {
      academic_level: AcademicLevel;
      user_role: UserRole;
      work_status: WorkStatus;
      work_type: WorkType;
      file_type: FileType;
      notification_type: NotificationType;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// Convenience type aliases
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Tag = Database["public"]["Tables"]["tags"]["Row"];
export type Work = Database["public"]["Tables"]["works"]["Row"];
export type WorkFile = Database["public"]["Tables"]["work_files"]["Row"];
export type WorkLink = Database["public"]["Tables"]["work_links"]["Row"];
export type ReviewLog = Database["public"]["Tables"]["review_logs"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];
export type AuditLog = Database["public"]["Tables"]["audit_logs"]["Row"];
