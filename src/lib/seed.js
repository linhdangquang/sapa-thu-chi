export const DEMO_SLUG = 'ae-sapa-12-2026';

export function demoSeed() {
  const members = [
    { id: 'm-dung', name: 'Dũng' },
    { id: 'm-linh', name: 'Linh' },
    { id: 'm-ha', name: 'Hà' },
    { id: 'm-tuan', name: 'Tuấn' },
    { id: 'm-mai', name: 'Mai' },
  ];
  const all = members.map((m) => m.id);
  const noMai = ['m-dung', 'm-linh', 'm-ha', 'm-tuan'];
  const three = ['m-dung', 'm-linh', 'm-tuan'];

  return {
    trip: {
      id: 't-demo',
      slug: DEMO_SLUG,
      name: 'Ae mình đi Sapa',
      destination: 'Sapa',
      start_date: '2026-12-18',
      end_date: '2026-12-20',
      currency: 'VND',
    },
    members,
    expenses: [
      {
        id: 'e-1',
        title: 'Xe limousine khứ hồi',
        amount: 3000000,
        payer_id: 'm-dung',
        category: 'di',
        spent_on: '2026-12-18',
        note: 'Xe 9 chỗ, đón ở Mỹ Đình 6h',
        shares: all,
      },
      {
        id: 'e-2',
        title: 'Homestay 2 đêm',
        amount: 2400000,
        payer_id: 'm-linh',
        category: 'o',
        spent_on: '2026-12-18',
        note: 'View thung lũng Mường Hoa',
        shares: all,
      },
      {
        id: 'e-3',
        title: 'Thắng cố tối đầu tiên',
        amount: 1150000,
        payer_id: 'm-tuan',
        category: 'an',
        spent_on: '2026-12-18',
        note: 'Quán ngay chợ Sapa',
        shares: all,
      },
      {
        id: 'e-4',
        title: 'Vé cáp treo Fansipan',
        amount: 3500000,
        payer_id: 'm-dung',
        category: 've',
        spent_on: '2026-12-19',
        note: 'Mai ở lại phố đi chợ',
        shares: noMai,
      },
      {
        id: 'e-5',
        title: 'Cà phê mây',
        amount: 280000,
        payer_id: 'm-ha',
        category: 'an',
        spent_on: '2026-12-19',
        note: '',
        shares: all,
      },
      {
        id: 'e-6',
        title: 'Chợ đêm mua đồ',
        amount: 640000,
        payer_id: 'm-mai',
        category: 'khac',
        spent_on: '2026-12-19',
        note: 'Khăn, găng tay cho cả nhóm',
        shares: all,
      },
      {
        id: 'e-7',
        title: 'Thuê xe máy 2 ngày',
        amount: 900000,
        payer_id: 'm-linh',
        category: 'di',
        spent_on: '2026-12-19',
        note: '3 xe, chỉ 3 người chạy',
        shares: three,
      },
      {
        id: 'e-8',
        title: 'Bữa sáng trước khi về',
        amount: 260000,
        payer_id: 'm-ha',
        category: 'an',
        spent_on: '2026-12-20',
        note: 'Phở + cà phê',
        shares: all,
      },
    ],
    settlements: [],
  };
}