import type { Performance, Show, TicketTier } from '../types';

export const SHOW: Show = {
  title: 'Cải Lương 3D: Hồn Việt Trong Diện Mạo Số',
  subtitle: 'Đêm diễn cải lương kết hợp công nghệ 3D mapping, đưa hồn Việt vào diện mạo số với trải nghiệm sân khấu sống động và giàu cảm xúc.',
  venue: 'Nhà hát TP.HCM',
  city: 'TP. Hồ Chí Minh',
  duration: '120 phút (không gồm giờ đón khách)',
  description:
    'Bản demo giới thiệu trải nghiệm đặt vé cho chương trình Cải Lương 3D: Hồn Việt Trong Diện Mạo Số. Nội dung, lịch diễn và giá vé trong trang này chỉ mang tính minh hoạ, không phải thông tin bán vé chính thức.',
  highlights: [
    'Cải lương truyền thống kết hợp trình diễn không gian số 3D',
    'Không gian sân khấu 3D mapping đậm chất văn hoá Việt',
    'Số lượng chỗ minh hoạ có hạn cho mỗi suất diễn',
  ],
};

export const PERFORMANCES: Performance[] = [
  { id: 'p1', dateLabel: 'Chủ Nhật, 20/12/2026', timeLabel: '19:30', note: 'Suất tối - mở cổng 18:30' },
  { id: 'p2', dateLabel: 'Thứ Hai, 21/12/2026', timeLabel: '15:00', note: 'Suất chiều - phù hợp gia đình' },
  { id: 'p3', dateLabel: 'Thứ Hai, 21/12/2026', timeLabel: '19:30', note: 'Suất tối - còn ít vé minh hoạ' },
];

export const TICKET_TIERS: TicketTier[] = [
  {
    id: 'diamond',
    name: 'Kim Cương',
    price: 1200000,
    color: '#d7b46a',
    description: 'Hàng ghế trung tâm, tầm nhìn đẹp nhất.',
    perks: ['Lối check-in ưu tiên (minh hoạ)', 'Quà lưu niệm demo', 'Tầm nhìn trung tâm'],
  },
  {
    id: 'platinum',
    name: 'Bạch Kim',
    price: 800000,
    color: '#c9ced6',
    description: 'Cân bằng giữa tầm nhìn và chi phí.',
    perks: ['Khu ghế đẹp', 'Phù hợp nhóm bạn', 'Check-in tiêu chuẩn'],
  },
  {
    id: 'standard',
    name: 'Phổ Thông',
    price: 450000,
    color: '#8fb3a1',
    description: 'Trải nghiệm trọn vẹn với mức giá dễ tiếp cận.',
    perks: ['Giá dễ tiếp cận', 'Không gian sân khấu đầy đủ', 'Phù hợp gia đình'],
  },
];

export const MAX_PER_TIER = 8;
