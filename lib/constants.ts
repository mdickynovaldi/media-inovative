// Application-wide constants

export const APP_NAME = "Cakrawala EduLab";
export const APP_DESCRIPTION = "Platform arsip dan showcase karya akademik";

export const ACADEMIC_LEVELS = [
  { value: "s1", label: "S1 (Sarjana)" },
  { value: "s2", label: "S2 (Magister)" },
  { value: "s3", label: "S3 (Doktor)" },
  { value: "dosen", label: "Dosen" },
  { value: "peneliti", label: "Peneliti" },
] as const;

export const WORK_TYPES = [
  { value: "website", label: "Website" },
  { value: "aplikasi", label: "Aplikasi" },
  { value: "jurnal", label: "Jurnal" },
  { value: "modul", label: "Modul" },
  { value: "media_pembelajaran", label: "Media Pembelajaran" },
  { value: "poster", label: "Poster" },
  { value: "skripsi", label: "Skripsi" },
  { value: "tesis", label: "Tesis" },
  { value: "disertasi", label: "Disertasi" },
  { value: "lainnya", label: "Lainnya" },
] as const;

export const WORK_STATUSES = [
  { value: "draft", label: "Draft", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
  { value: "submitted", label: "Menunggu Review", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300" },
  { value: "revision", label: "Revisi", color: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300" },
  { value: "approved", label: "Disetujui", color: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" },
  { value: "rejected", label: "Ditolak", color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300" },
  { value: "published", label: "Dipublikasi", color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300" },
] as const;

export const FILE_LIMITS = {
  avatar: { maxSize: 5 * 1024 * 1024, types: ["image/jpeg", "image/png", "image/webp", "image/gif"] },
  cv: { maxSize: 10 * 1024 * 1024, types: ["application/pdf"] },
  workPdf: { maxSize: 20 * 1024 * 1024, types: ["application/pdf"] },
  poster: { maxSize: 5 * 1024 * 1024, types: ["image/jpeg", "image/png", "image/webp"] },
  hki: { maxSize: 20 * 1024 * 1024, types: ["application/pdf", "image/jpeg", "image/png"] },
} as const;

export const LINK_LABELS = [
  "Website",
  "Repository",
  "Video",
  "DOI",
  "Demo",
  "Dokumentasi",
  "Lainnya",
] as const;

export const ITEMS_PER_PAGE = 12;
