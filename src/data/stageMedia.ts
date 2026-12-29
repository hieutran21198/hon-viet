import { base } from '../utils/path';
/**
 * Nguồn hiển thị trên màn sân khấu 3D.
 *
 * Cách dùng nhanh:
 *  - Thả file vào public/images/ rồi đổi `src` ở STAGE_MEDIA (vd: '/images/stage-media.mp4').
 *  - Hoặc bấm "Chèn ảnh / video" trên trang để chọn file ngay từ máy (không cần sửa code).
 */
export type StageMediaType = 'image' | 'video';

export type StageMedia = {
  src: string;
  type: StageMediaType;
  label: string;
};

export const STAGE_FALLBACK_IMAGE = base + '/images/cailuong-stage-bg.svg';

/** Ảnh/video mặc định. File chưa có thì tự động dùng ảnh nền cải lương làm placeholder. */
export const STAGE_MEDIA: StageMedia = {
  src: base + '/images/stage-projection.svg',
  type: 'image',
  label: 'Sân khấu Hồn Việt',
};

export function isVideoSrc(src: string): boolean {
  return /\.(mp4|webm|mov|ogv|ogg)(\?|$)/i.test(src);
}

export function detectStageMediaType(file: File): StageMediaType {
  return file.type.startsWith('video/') ? 'video' : 'image';
}
