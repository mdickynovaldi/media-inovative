import { z } from "zod/v4";

export const profileSchema = z.object({
  full_name: z
    .string()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  bio: z.string().max(500, "Bio maksimal 500 karakter").optional().or(z.literal("")),
  institution: z.string().max(200).optional().or(z.literal("")),
  study_program: z.string().max(200).optional().or(z.literal("")),
  academic_level: z.enum(["s1", "s2", "s3", "dosen", "peneliti"]).optional().or(z.literal("")),
  research_interests: z.string().max(500).optional().or(z.literal("")),
  email: z.string().email("Email tidak valid").optional().or(z.literal("")),
  linkedin_url: z.string().url("URL LinkedIn tidak valid").optional().or(z.literal("")),
  orcid_url: z.string().url("URL ORCID tidak valid").optional().or(z.literal("")),
  google_scholar_url: z.string().url("URL Google Scholar tidak valid").optional().or(z.literal("")),
  sinta_url: z.string().url("URL SINTA tidak valid").optional().or(z.literal("")),
  is_public: z.boolean().default(false),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
