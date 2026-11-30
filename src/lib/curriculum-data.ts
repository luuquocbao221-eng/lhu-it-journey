import { CourseGroup, CourseRecord } from "@/types/journey";

// Source: "Danh sách môn học toàn khóa" PDF uploaded by the student (68 courses, total weight 154).
// Grades start empty (score10 = null). "isCore" = môn xương sống cho hướng Software / System Engineer.
type Raw = [code: string, name: string, credits: number, sem: number, group: CourseGroup, isCore?: boolean];

const RAW: Raw[] = [
  // Học kỳ 1
  ["11112", "Giáo Dục Quốc Phòng - HP1 (Lý Thuyết)", 0, 1, "skill"],
  ["11113", "Giáo Dục Quốc Phòng - HP2 (Lý Thuyết)", 0, 1, "skill"],
  ["11114", "Giáo Dục Quốc Phòng - HP3 (Thực Hành)", 0, 1, "skill"],
  ["11115", "Giáo Dục Quốc Phòng - HP4 (Thực Hành)", 0, 1, "skill"],
  ["102002", "Giáo dục thể chất 1", 0, 1, "skill"],
  ["190008", "Kỹ năng tìm kiếm và xử lý thông tin", 0, 1, "skill"],
  ["111156", "Lắp ráp và tối ưu hệ thống máy tính", 3, 1, "major"],
  ["102146", "Ngoại ngữ 1", 2, 1, "language"],
  ["111155", "Nhập môn lập trình", 3, 1, "major", true],
  ["111154", "Nhập môn ngành", 3, 1, "major"],
  ["111157", "Phần mềm mã nguồn mở", 3, 1, "major", true],
  ["102113", "Toán cao cấp 1 {CNTT}", 4, 1, "general"],
  ["111158", "Vật lý thực hành", 2, 1, "general"],
  // Học kỳ 2
  ["111159", "Điện tử trong IoT", 3, 2, "major"],
  ["102003", "Giáo dục thể chất 2", 0, 2, "skill"],
  ["111161", "Kỹ Thuật lập trình", 3, 2, "major", true],
  ["102147", "Ngoại ngữ 2", 2, 2, "language"],
  ["111050", "Thiết kế UI/UX", 3, 2, "major", true],
  ["102112", "Tin học đại cương {2025 trở về sau}", 3, 2, "general"],
  ["111174", "Toán rời rạc và LTDT", 3, 2, "major", true],
  ["102087", "Xác suất thống kê {CNTT từ khóa 2021}", 2, 2, "general"],
  // Học kỳ 3
  ["111167", "Cấu trúc dữ liệu và giải thuật", 3, 3, "major", true],
  ["102065", "Chủ nghĩa xã hội khoa học", 2, 3, "political"],
  ["111166", "Cơ sở dữ liệu", 3, 3, "major", true],
  ["102004", "Giáo dục thể chất 3", 0, 3, "skill"],
  ["102064", "Kinh tế chính trị Mác - Lênin", 2, 3, "political"],
  ["190027", "Kỹ năng viết CV (curriculum vitae) điện tử và trả lời phỏng vấn", 0, 3, "skill"],
  ["111160", "Mạng máy tính", 3, 3, "major", true],
  ["102148", "Ngoại ngữ 3", 2, 3, "language"],
  ["111164", "Thiết kế web", 3, 3, "major", true],
  ["111163", "Tín hiệu số cơ bản", 2, 3, "major"],
  ["102063", "Triết học Mác - Lênin", 3, 3, "political"],
  // Học kỳ 4
  ["111170", "Hệ quản trị CSDL", 3, 4, "major", true],
  ["111173", "Kiến tập", 2, 4, "major"],
  ["190001", "Kỹ năng giải quyết vấn đề và ra quyết định", 0, 4, "skill"],
  ["111171", "Lập trình Front-End", 3, 4, "major", true],
  ["111172", "Lập trình hướng đối tượng", 3, 4, "major", true],
  ["111165", "Mạng máy tính nâng cao", 3, 4, "major"],
  ["102149", "Ngoại ngữ 4", 3, 4, "language"],
  ["102153", "Pháp luật đại cương {2026 trở đi}", 3, 4, "general"],
  ["102033", "Tư tưởng Hồ Chí Minh", 2, 4, "political"],
  // Học kỳ 5
  ["111175", "Dịch vụ mạng", 3, 5, "major"],
  ["111176", "Lập trình Back-End", 3, 5, "major", true],
  ["111181", "Lập trình giao tiếp thiết bị", 3, 5, "major"],
  ["102066", "Lịch sử Đảng Cộng sản Việt Nam", 2, 5, "political"],
  ["102150", "Ngoại ngữ 5", 3, 5, "language"],
  ["111168", "Nhập môn Phát triển dự án kỹ thuật", 3, 5, "major", true],
  ["111179", "Phân tích thiết kế hệ thống hướng quan hệ", 3, 5, "major", true],
  ["111241", "Phân tích và thiết kế hệ thống thông tin", 3, 5, "major", true],
  // Học kỳ 6
  ["111244", "Kỹ thuật xử lý dữ liệu với Python", 3, 6, "major"],
  ["111186", "Lập trình Python trong thị giác máy tính", 3, 6, "major"],
  ["111182", "Lập trình ứng dụng di động", 3, 6, "major", true],
  ["111184", "Lập trình ứng dụng web", 3, 6, "major", true],
  ["102151", "Ngoại ngữ 6", 3, 6, "language"],
  ["111242", "Phân tích dữ liệu thông minh", 3, 6, "major"],
  ["111243", "Phân tích dữ liệu văn bản", 3, 6, "major"],
  ["111183", "Thiết kế hệ thống mạng", 3, 6, "major"],
  // Học kỳ 7
  ["111246", "Generative AI & AI Agents", 3, 7, "major"],
  ["190024", "Kỹ năng Khởi nghiệp", 0, 7, "skill"],
  ["111189", "Phát triển ứng dụng", 3, 7, "major", true],
  ["111188", "Quản trị website trên VPS", 3, 7, "major", true],
  ["199007", "Software Integration and Engineering", 3, 7, "major", true],
  ["199006", "Software Project, Process and Quality Management", 3, 7, "major", true],
  ["199005", "Software Verification, Validation, and Testing", 3, 7, "major", true],
  ["199008", "Technology Entrepreneurship", 3, 7, "major"],
  ["111245", "Trực quan hóa và kể chuyện với dữ liệu", 3, 7, "major"],
  // Học kỳ 8
  ["111192", "Thực tập", 6, 8, "major", true],
  ["111193", "Tốt nghiệp", 8, 8, "major", true],
];

export const CURRICULUM_SEED: CourseRecord[] = RAW.map(
  ([code, name, credits, sem, group, isCore]) => ({
    code,
    name,
    credits,
    semesterIndex: sem as CourseRecord["semesterIndex"],
    group,
    isCore: Boolean(isCore),
    score10: null,
  })
);

/**
 * Quy đổi điểm thang 10 → thang 4 theo khung phổ biến của hệ tín chỉ tại Việt Nam.
 * CẦN KIỂM CHỨNG với quy chế học vụ hiện hành của ĐH Lạc Hồng.
 */
export function score10To4(score: number): { gpa4: number; letter: string } {
  if (score >= 8.5) return { gpa4: 4.0, letter: "A" };
  if (score >= 8.0) return { gpa4: 3.5, letter: "B+" };
  if (score >= 7.0) return { gpa4: 3.0, letter: "B" };
  if (score >= 6.5) return { gpa4: 2.5, letter: "C+" };
  if (score >= 5.5) return { gpa4: 2.0, letter: "C" };
  if (score >= 5.0) return { gpa4: 1.5, letter: "D+" };
  if (score >= 4.0) return { gpa4: 1.0, letter: "D" };
  return { gpa4: 0, letter: "F" };
}

export function computeGpa(courses: CourseRecord[]): {
  gpa4: number | null;
  gpa10: number | null;
  gradedCredits: number;
} {
  const graded = courses.filter((c) => c.credits > 0 && c.score10 !== null);
  const credits = graded.reduce((s, c) => s + c.credits, 0);
  if (!credits) return { gpa4: null, gpa10: null, gradedCredits: 0 };
  const sum4 = graded.reduce((s, c) => s + score10To4(c.score10 as number).gpa4 * c.credits, 0);
  const sum10 = graded.reduce((s, c) => s + (c.score10 as number) * c.credits, 0);
  return {
    gpa4: Math.round((sum4 / credits) * 100) / 100,
    gpa10: Math.round((sum10 / credits) * 100) / 100,
    gradedCredits: credits,
  };
}
