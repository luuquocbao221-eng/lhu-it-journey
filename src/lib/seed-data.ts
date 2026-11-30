import { JourneyDatabase, RoadmapItem } from "@/types/journey";
import { CURRICULUM_SEED } from "./curriculum-data";

type Y = 1 | 2 | 3 | 4;
type S = 1 | 2;

function rm(
  id: string,
  year: Y,
  semester: S,
  category: RoadmapItem["category"],
  title: string,
  description: string,
  isCore = false,
  status: RoadmapItem["status"] = "todo"
): RoadmapItem {
  return { id, year, semester, category, title, description, isCore, status, createdAt: "2026-11-28T10:00:00Z" };
}

// Lộ trình bám theo CTĐT thật của LHU (HK1..HK8 ↔ Năm 1..4 × HK1/HK2).
// Ngân sách giả định: ~10–12 giờ tự học/tuần trong học kỳ (4 buổi), ~20 giờ/tuần dịp hè nếu không đi làm.
const ROADMAP: RoadmapItem[] = [
  // ───────── NĂM 1 – HK1 (09/2026 – 01/2027)
  rm("y1s1-a", 1, 1, "academic", "Chốt điểm cao: Nhập môn lập trình • Toán cao cấp 1 • Phần mềm mã nguồn mở",
    "3 môn nặng hệ số nhất HK1 (3+4+3). Toán cao cấp 1 hệ số 4 – môn dễ kéo GPA xuống nhất. Mục tiêu mỗi môn ≥ 8.5.", true, "in_progress"),
  rm("y1s1-t", 1, 1, "tech", "Git/GitHub + Linux cơ bản (tận dụng môn Phần mềm mã nguồn mở)",
    "Commit đều ≥ 4 ngày/tuần; biết branch, PR, .gitignore, lệnh Linux cơ bản.", true, "in_progress"),
  rm("y1s1-l", 1, 1, "language", "Tiếng Anh nền: từ 4.0 → củng cố ngữ pháp & 1.000 từ vựng cốt lõi",
    "~3–4 giờ/tuần. Chưa luyện đề IELTS; tập trung ngữ pháp, phát âm, nghe hiểu cơ bản.", true, "in_progress"),
  rm("y1s1-p", 1, 1, "project", "Website LHU IT Journey (Portfolio #1)",
    "Hoàn thành khi: deploy online, có ≥ 5 kỷ niệm + nhập điểm HK1 thật.", false, "in_progress"),
  rm("y1s1-c", 1, 1, "club", "Hackathon 24–26/11/2026 (Top 10/34 vòng loại UX/UI) & hòa nhập CLB SmartThings",
    "Viết bài post-mortem: vì sao chung kết chưa tốt, 3 điều sẽ làm khác ở 2027.", false, "done"),

  // ───────── NĂM 1 – HK2 (02/2027 – 06/2027) + Hè 2027
  rm("y1s2-a", 1, 2, "academic", "Kỹ thuật lập trình • Toán rời rạc & LTĐT • Thiết kế UI/UX",
    "Ba môn xương sống HK2. Thiết kế UI/UX là thế mạnh của bạn – mục tiêu 9.0+ và biến đồ án thành case study portfolio.", true),
  rm("y1s2-t", 1, 2, "tech", "JavaScript sâu + bắt đầu DSA sớm (trước khi học CTDL&GT ở HK3)",
    "50 bài Easy (LeetCode/Codeforces). JS: closure, async/await, DOM, fetch API.", true),
  rm("y1s2-l", 1, 2, "language", "Hè 2027: tiếng Anh tăng tốc → mục tiêu thi thử đạt 5.0–5.5",
    "Hè ~6–8 giờ/tuần cho tiếng Anh. CHƯA học tiếng Trung để không chia nhỏ sức khi nền tiếng Anh còn thấp.", false),
  rm("y1s2-p", 1, 2, "project", "Hè 2027: 1 Web App full-stack nhỏ (Next.js + DB) có người dùng thật",
    "Hoàn thành khi: có đăng nhập, CRUD, deploy, README + ≥ 10 người dùng thử (bạn cùng lớp/CLB).", false),

  // ───────── NĂM 2 – HK3 (09/2027 – 01/2028)
  rm("y2s1-a", 2, 1, "academic", "CTDL & Giải thuật • Cơ sở dữ liệu • Mạng máy tính • Thiết kế web",
    "Học kỳ quan trọng nhất cho nghề. Đồng thời có 3 môn LLCT (Triết 3, KTCT 2, CNXHKH 2 = 7 hệ số) – không được xem nhẹ nếu muốn GPA top.", true),
  rm("y2s1-t", 2, 1, "tech", "TypeScript + Node.js/Express hoặc Next.js API + SQL thực chiến",
    "Viết REST API có validate, phân trang, xử lý lỗi; tối thiểu 30 câu SQL JOIN/GROUP BY.", true),
  rm("y2s1-c", 2, 1, "club", "Hackathon 2027 — mục tiêu vào chung kết & Top 5",
    "Đội 3–4 người: bạn giữ UX/UI + Front-End, cần 1 người Back-End mạnh. Bản demo phải chạy thật.", false),
  rm("y2s1-s", 2, 1, "milestone", "Kỹ năng viết CV & phỏng vấn (môn 0 hệ số) → làm CV bản đầu",
    "CV 1 trang tiếng Anh, có link GitHub + website portfolio.", false),

  // ───────── NĂM 2 – HK4 (02/2028 – 06/2028) + Hè 2028
  rm("y2s2-a", 2, 2, "academic", "Lập trình hướng đối tượng • Hệ quản trị CSDL • Lập trình Front-End",
    "OOP xếp HK4 là khá muộn: hãy tự học trước từ hè 2027 để kịp dùng cho Hackathon 2027.", true),
  rm("y2s2-k", 2, 2, "milestone", "Kiến tập (2 hệ số): chọn doanh nghiệp bạn muốn thực tập ở HK8",
    "Ghi chép stack công nghệ, quy trình làm việc; xin liên hệ người hướng dẫn.", false),
  rm("y2s2-t", 2, 2, "tech", "Docker + deploy lên VPS/cloud + CI cơ bản (GitHub Actions)",
    "Container hóa web app hè 2027, tự động chạy test & build khi push.", false),
  rm("y2s2-l", 2, 2, "language", "Hè 2028: tiếng Anh 6.0 (thi thử) + bắt đầu tiếng Trung HSK 1",
    "Chỉ bắt đầu tiếng Trung nếu tiếng Anh đã đạt ~5.5–6.0. Tiếng Trung 2–3 giờ/tuần.", false),
  rm("y2s2-c", 2, 2, "club", "CLB SmartThings: lên vai trò Core / phụ trách mảng UI–Front-End",
    "Có tên trong ≥ 1 dự án thật của CLB, có PR được merge.", false),

  // ───────── NĂM 3 – HK5 (09/2028 – 01/2029)
  rm("y3s1-a", 3, 1, "academic", "Lập trình Back-End • PTTK hệ thống thông tin • PTTK hướng quan hệ • Nhập môn PT dự án kỹ thuật",
    "Bộ 4 môn gần nhất với nghề System/Software Engineer trong CTĐT.", true),
  rm("y3s1-t", 3, 1, "tech", "Tự học phần CTĐT KHÔNG dạy: Hệ điều hành & nền tảng System Design",
    "Process/thread, bộ nhớ, concurrency; caching (Redis), message queue, load balancing, rate limiting.", true),
  rm("y3s1-c", 3, 1, "club", "Hackathon 2028 — mục tiêu đạt giải",
    "Sản phẩm có kiến trúc rõ ràng + load test (đo được RPS/latency) + pitch tốt.", false),
  rm("y3s1-i", 3, 1, "milestone", "Lập trình giao tiếp thiết bị → dự án IoT cùng CLB SmartThings",
    "Kết hợp Điện tử trong IoT (HK2) để có 1 sản phẩm IoT + dashboard web.", false),

  // ───────── NĂM 3 – HK6 (02/2029 – 06/2029) + Hè 2029
  rm("y3s2-a", 3, 2, "academic", "Lập trình ứng dụng web • Lập trình ứng dụng di động • Python xử lý dữ liệu",
    "Học kỳ có 3 môn Python/dữ liệu – dùng làm bước tự học Python backend (FastAPI).", true),
  rm("y3s2-l", 3, 2, "language", "Thi IELTS chính thức (mục tiêu 6.5–7.0)",
    "Chỉ đăng ký khi 2 lần thi thử liên tiếp ≥ 6.5. Nếu chưa đạt 7.0, thi lại HK7.", true),
  rm("y3s2-r", 3, 2, "tech", "Rust (tùy chọn): 1 CLI tool hoặc service nhỏ",
    "Chỉ làm khi GPA, tiếng Anh và back-end đúng tiến độ. Đây là mục tiêu đầu tiên được phép cắt.", false),
  rm("y3s2-i", 3, 2, "milestone", "Hè 2029: Senior CLB SmartThings + thực tập hè (nếu có cơ hội)",
    "Thực tập chính thức nằm ở HK8; thực tập hè là điểm cộng, không bắt buộc.", false),

  // ───────── NĂM 4 – HK7 (09/2029 – 01/2030)
  rm("y4s1-a", 4, 1, "academic", "Software Integration • Verification & Testing • Project/Process/Quality • Quản trị website trên VPS • Phát triển ứng dụng",
    "Cụm môn kỹ nghệ phần mềm, nhiều môn tên tiếng Anh – tận dụng IELTS. Thêm Generative AI & AI Agents.", true),
  rm("y4s1-j", 4, 1, "milestone", "Rải hồ sơ thực tập HK8 (09–11/2029)",
    "≥ 15 hồ sơ, ưu tiên công ty có lộ trình giữ lại sau thực tập. Luyện phỏng vấn DSA + System Design cơ bản.", true),
  rm("y4s1-h", 4, 1, "language", "HSK 3 (theo định dạng HSK 3.0, có thi Nói) — nếu tiến độ cho phép",
    "Nếu chưa kịp, dời đến trước tốt nghiệp. Kiểm tra định dạng & lịch thi trước khi đăng ký.", false),

  // ───────── NĂM 4 – HK8 (02/2030 – 06/2030)
  rm("y4s2-a", 4, 2, "milestone", "Thực tập (6 hệ số) → chuyển thành offer chính thức",
    "Có ≥ 3 đóng góp đo được ở công ty (feature, bug fix, cải thiện hiệu năng).", true),
  rm("y4s2-p", 4, 2, "project", "Tốt nghiệp (8 hệ số): sản phẩm flagship",
    "Có tài liệu kiến trúc, test, CI/CD, video demo. Hệ số 8 – lớn nhất toàn khóa.", true),
];

export const INITIAL_SEED_DATA: JourneyDatabase = {
  profile: {
    fullName: "Sinh viên CNTT — ĐH Lạc Hồng",
    headline: "Năm 1 CNTT • CLB SmartThings • Hướng Software Engineer → System Design",
    university: "Đại học Lạc Hồng (LHU) — Khoa Công nghệ Thông tin",
    major: "Công nghệ Thông tin",
    cohort: "Khóa 2026 – 2030",
    currentYear: 1,
    currentSemester: 1,
    clubName: "CLB SmartThings",
    clubRole: "Thành viên → Core → Senior",
    targetRole: "Back-End / Full-stack Engineer → System Design",
    bio: "Hành trình 4 năm: GPA xuất sắc, tiếng Anh từ 4.0 lên 7.0, xây sản phẩm web/app thật, trưởng thành qua Hackathon 2027–2028 và các dự án của CLB SmartThings.",
    kpis: {
      currentGpa: 0,
      targetGpa: 3.6,
      scholarshipNote: "Mục tiêu loại Xuất sắc & học bổng khuyến khích LHU",
      ieltsCurrent: 4.0,
      ieltsTarget: 7.0,
      hskCurrent: 0,
      hskTarget: 3,
      dsaSolved: 0,
      dsaTarget: 300,
    },
    gpaHistory: [
      { semester: "HK1", year: 1, term: 1, gpa: null, target: 3.6 },
      { semester: "HK2", year: 1, term: 2, gpa: null, target: 3.6 },
      { semester: "HK3", year: 2, term: 1, gpa: null, target: 3.6 },
      { semester: "HK4", year: 2, term: 2, gpa: null, target: 3.6 },
      { semester: "HK5", year: 3, term: 1, gpa: null, target: 3.6 },
      { semester: "HK6", year: 3, term: 2, gpa: null, target: 3.6 },
      { semester: "HK7", year: 4, term: 1, gpa: null, target: 3.6 },
      { semester: "HK8", year: 4, term: 2, gpa: null, target: 3.6 },
    ],
    countdowns: [
      {
        id: "cd-hack-2027",
        title: "Hackathon 2027 (ngày dự kiến)",
        subtitle: "Mục tiêu vào chung kết & Top 5 – demo chạy thật",
        targetDate: "2027-11-24",
        category: "hackathon",
      },
      {
        id: "cd-hack-2028",
        title: "Hackathon 2028 (ngày dự kiến)",
        subtitle: "Mục tiêu đạt giải – kiến trúc rõ ràng, có load test",
        targetDate: "2028-11-24",
        category: "hackathon",
      },
      {
        id: "cd-ielts",
        title: "Thi IELTS chính thức",
        subtitle: "Mục tiêu 6.5–7.0 (chỉ thi khi thi thử ≥ 6.5)",
        targetDate: "2029-06-15",
        category: "exam",
      },
      {
        id: "cd-intern",
        title: "Bắt đầu Thực tập HK8",
        subtitle: "Rải hồ sơ từ 09/2029",
        targetDate: "2030-02-15",
        category: "milestone",
      },
    ],
  },
  roadmap: ROADMAP,
  courses: CURRICULUM_SEED,
  memories: [
    {
      id: "mem-hack-2026",
      title: "Hackathon 24–26/11/2026: Top 10/34 vòng loại UX/UI",
      content:
        "Cuộc thi Hackathon đầu tiên khi mới là sinh viên năm 1. Vòng loại đứng thứ 10/34 ở mảng UX/UI. Vòng chung kết chưa đạt kết quả như mong muốn — mình quyết định sẽ thi tiếp vào năm 2027 và 2028.",
      lessonLearned: "(Hãy tự viết lại bài học thật của bạn ở đây.)",
      date: "2026-11-26",
      mood: "fired_up",
      tags: ["Hackathon 2026", "UX/UI", "Năm 1"],
      year: 1,
      semester: 1,
      roadmapItemId: "y1s1-c",
      isPublic: true,
      media: [],
      createdAt: "2026-11-26T21:00:00Z",
    },
    {
      id: "mem-smartthings-join",
      title: "Trở thành thành viên CLB SmartThings",
      content:
        "Mục tiêu: học kinh nghiệm từ các anh chị đi trước, được tham gia dự án thật và từng bước lên Senior.",
      date: "2026-11-01",
      mood: "inspired",
      tags: ["SmartThings", "CLB"],
      year: 1,
      semester: 1,
      isPublic: true,
      media: [],
      createdAt: "2026-11-01T19:00:00Z",
    },
  ],
  projects: [
    {
      id: "proj-journey-web",
      name: "LHU IT Journey — Lộ trình 4 năm & Nhật ký Kỷ niệm",
      tagline: "Theo dõi lộ trình, CTĐT & GPA, ngoại ngữ và lưu giữ ảnh/video kỷ niệm",
      description:
        "Website cá nhân Full-stack: lộ trình 8 học kỳ bám CTĐT LHU, tự tính GPA từ điểm từng môn, dashboard KPI, nhật ký đa phương tiện với chế độ Công khai / Riêng tư.",
      status: "building",
      techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
      year: 1,
      highlights: [
        "Chế độ Công khai (Portfolio) & Riêng tư (Nhật ký)",
        "Tự tính GPA có trọng số từ 68 môn trong CTĐT",
        "Upload ảnh/video ngắn & nhúng YouTube/Google Drive",
      ],
      isPublic: true,
      createdAt: "2026-11-28T15:00:00Z",
    },
  ],
  reflections: [],
};
