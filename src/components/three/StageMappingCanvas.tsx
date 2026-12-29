'use client';

import { useWebGL } from '../../utils/webgl';
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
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

function StaticPreview({ media, label, onError }: { media: StageMedia; label: string; onError: () => void }) {
  return (
    <div className="stage-fallback">
      <img src={STAGE_FALLBACK_IMAGE} alt="Sân khấu Cải Lương 3D" />
      {media.type === 'video' ? (
        <video key={media.src} onError={onError} className="stage-fallback-media" src={media.src} poster={STAGE_FALLBACK_IMAGE} autoPlay muted loop playsInline />
      ) : (
        <img className="stage-fallback-media" src={media.src} alt="Ảnh sân khấu đã chọn" onError={onError} />
      )}
      <div className="stage-fallback-label">{label}</div>
    </div>
  );
}

export function StageMappingCanvas() {
  const webgl = useWebGL();
  const [enabled, setEnabled] = useState(true);
  const [media, setMedia] = useState<StageMedia>(DEFAULT_MEDIA);
  const [error, setError] = useState('');
  const reportError = useCallback(() => {
    setError('Trình duyệt không mở được tệp này. Hãy thử ảnh JPG, PNG, WebP hoặc video MP4, WebM.');
  }, []);
  const frameRef = useRef<HTMLDivElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  const pickFile = (file?: File) => {
    if (!file) return;
    setError('');
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setMedia({ src: url, type: detectStageMediaType(file), label: file.name });
    const frame = frameRef.current;
    if (frame && frame.getBoundingClientRect().top < 76) {
      frame.scrollIntoView({ block: 'center' });
    }
  };

  const resetMedia = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setMedia(DEFAULT_MEDIA);
    setError('');
  };

  return (
    <div className="stage-visual">
      <div className="stage-visual-frame" ref={frameRef}>
        {error ? (
          <div className="stage-fallback"><img src={STAGE_FALLBACK_IMAGE} alt="Sân khấu" /></div>
        ) : webgl && enabled ? (
          <Suspense fallback={<StaticPreview onError={reportError} media={media} label="Đang tải hiệu ứng 3D..." />}>
            <Scene media={media} onError={reportError} />
          </Suspense>
        ) : (
          <StaticPreview onError={reportError} media={media} label="Chế độ ảnh tĩnh" />
        )}
        <div className="stage-overlay-badge">Demo 3D mapping</div>
      </div>

      {error && <p role="alert" className="form-error">{error}</p>}
      <div className="stage-media-picker">
        <label
          className="stage-media-drop"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            pickFile(event.dataTransfer.files[0]);
          }}
        >
          <input
            aria-label="Chọn ảnh hoặc video sân khấu"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,image/*,video/*"
            onChange={(event) => {
              pickFile(event.currentTarget.files?.[0]);
              event.currentTarget.value = '';
            }}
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
