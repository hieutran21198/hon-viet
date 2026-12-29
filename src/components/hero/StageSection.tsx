import { StageMappingCanvas } from '../three/StageMappingCanvas';

export function StageSection() {
  return (
    <section className="section section-stage" id="stage">
      <div className="container">
        <div className="section-head section-head-row">
          <div>
            <p className="eyebrow">Không gian sân khấu</p>
            <h2 className="section-title">Ảnh sân khấu & hiệu ứng 3D mapping</h2>
            <p className="muted section-lead">
              Kéo để đổi góc nhìn sân khấu. Bạn có thể chọn ảnh hoặc video trên thiết bị để thử chiếu lên phông nền. Tệp chỉ được mở trong trình duyệt của bạn.
            </p>
          </div>
        </div>
        <div className="stage-layout">
          <StageMappingCanvas />
        </div>
      </div>
    </section>
  );
}
