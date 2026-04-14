export interface UpdateLessonBody {
  title?: string;
  /** @nullable */
  description?: string | null;
  videoType?: string;
  /** @nullable */
  videoUrl?: string | null;
  /** @nullable */
  videoFilePath?: string | null;
  /** @nullable */
  googleMeetLink?: string | null;
  /** @nullable */
  liveSessionAt?: string | null;
  /** @nullable */
  duration?: number | null;
  sortOrder?: number;
  isFree?: boolean;
}
