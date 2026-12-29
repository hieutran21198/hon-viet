'use client';

import { useWebGL } from '../../utils/webgl';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  STAGE_FALLBACK_IMAGE,
  STAGE_MEDIA,
  detectStageMediaType,
  isVideoSrc,
  type StageMedia,
} from '../../data/stageMedia';
import { Button } from '../common/Button';

const Scene = lazy(() => import('./StageMappingScene'));

const DEFAULT_MEDIA: StageMedia = {
  ...STAGE_MEDIA,
  type: isVideoSrc(STAGE_MEDIA.src) ? 'video' : STAGE_MEDIA.type,
};

function StaticPreview({ media, label }: { media: StageMedia; label: string }) {
  return (
    <div className="stage-fallback">
      <img src={STAGE_FALLBACK_IMAGE} alt="Sân khấu Cải Lương 3D" />
      {media.type === 'video' ? (
        <video className="stage-fallback-media" src={media.src} poster={STAGE_FALLBACK_IMAGE} autoPlay muted loop playsInline />
      ) : (
        <img className="stage-fallback-media" src={media.src} alt="Ảnh sân khấu đã chọn" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      )}
      <div className="stage-fallback-label">{label}</div>
    </div>
  );
}

export function StageMappingCanvas() {
  const webgl = useWebGL();
  const [enabled, setEnabled] = useState(true);
  const [media, setMedia] = useState<StageMedia>(DEFAULT_MEDIA);
  const fileRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setMedia({ src: url, type: detectStageMediaType(file), label: file.name });
    e.target.value = '';
  };

  const resetMedia = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setMedia(DEFAULT_MEDIA);
  };

  return (
    <div className="stage-visual">
      <div className="stage-visual-frame">
        {webgl && enabled ? (
          <Suspense fallback={<StaticPreview media={media} label="Đang tải hiệu ứng 3D..." />}>
            <Scene media={media} fallbackUrl={STAGE_FALLBACK_IMAGE} />
          </Suspense>
        ) : (
          <StaticPreview media={media} label="Chế độ ảnh tĩnh" />
        )}
        <div className="stage-overlay-badge">Demo 3D mapping</div>
      </div>

      <div className="stage-media-picker">
        <label className="stage-media-drop">
          <input
            ref={fileRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,image/*,video/*"
            onChange={onPickFile}
            hidden
          />
          <span className="stage-media-plus">＋</span>
          <span className="stage-media-copy">
            <strong>Chèn ảnh / video vào khung sân khấu</strong>
            <small>JPG · PNG · WEBP · MP4 · WEBM — hiện dùng: {media.label}</small>
          </span>
          <span className="stage-media-choose">Chọn file</span>
        </label>
        {media.src !== DEFAULT_MEDIA.src && (
          <Button variant="ghost" onClick={resetMedia}>Dùng mặc định</Button>
        )}
      </div>

      {webgl && <div className="stage-visual-actions">
        <Button variant="soft" onClick={() => setEnabled((v) => !v)}>
          {enabled ? 'Tắt hiệu ứng 3D' : 'Bật hiệu ứng 3D'}
        </Button>
      </div>}
    </div>
  );
}
