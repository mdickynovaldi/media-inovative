import { z } from "zod/v4";

export const workSchema = z.object({
  title: z
    .string()
    .min(3, "Judul minimal 3 karakter")
    .max(255, "Judul maksimal 255 karakter"),
  description: z.string().max(2000, "Deskripsi maksimal 2000 karakter").optional().or(z.literal("")),
  abstract: z.string().max(3000, "Abstrak maksimal 3000 karakter").optional().or(z.literal("")),
  category_id: z.string().uuid("Pilih kategori").optional().or(z.literal("")),
  work_type: z.enum([
    "website", "aplikasi", "jurnal", "modul",
    "media_pembelajaran", "poster", "skripsi",
    "tesis", "disertasi", "lainnya",
  ]),
  year: z.coerce.number().min(1990, "Tahun minimal 1990").max(2030, "Tahun maksimal 2030").optional(),
  doi: z.string().max(255).optional().or(z.literal("")),
  license: z.string().max(100).optional().or(z.literal("")),
  advisor: z.string().max(200).optional().or(z.literal("")),
  affiliation: z.string().max(200).optional().or(z.literal("")),
  is_public: z.boolean().default(false),
  tags: z.array(z.string()).max(10, "Maksimal 10 tag").optional(),
});

export const workLinkSchema = z.object({
  url: z.string().url("URL tidak valid"),
  label: z.string().min(1, "Label wajib diisi").max(50, "Label maksimal 50 karakter"),
});

export const reviewSchema = z.object({
  work_id: z.string().uuid(),
  new_status: z.enum(["approved", "rejected", "revision", "published"]),
  feedback: z.string().max(2000, "Feedback maksimal 2000 karakter").optional().or(z.literal("")),
});

// Feedback required when rejecting or requesting revision
export const reviewWithFeedbackSchema = reviewSchema.refine(
  (data) => {
    if (data.new_status === "rejected" || data.new_status === "revision") {
      return data.feedback && data.feedback.trim().length > 0;
    }
    return true;
  },
  {
    message: "Feedback wajib diisi saat menolak atau meminta revisi",
    path: ["feedback"],
  }
);

export type WorkFormData = z.infer<typeof workSchema>;
export type WorkLinkFormData = z.infer<typeof workLinkSchema>;
export type ReviewFormData = z.infer<typeof reviewSchema>;
