# SPECIFICATION DOCUMENT: PORTFOLIO TRẢI NGHIỆM ĐỈNH CAO (LIQUID GLASS / IOS DESIGN SYSTEM)

> **Design Authority:** Lead UI/UX Designer — Apple Design & Human Interface Philosophy  
> **Target Experience:** Personal Portfolio for Elite Creative Technologist / Senior Software Engineer  
> **Design Language:** Apple Liquid Glass (iOS / visionOS Translucent Materiality)  
> **Version:** 1.0.0 — Production Standard  

---

## 1. TRIẾT LÝ THIẾT KẾ (DESIGN PHILOSOPHY & VISION)

Dự án Portfolio được định hình dựa trên ngôn ngữ thiết kế tinh hoa nhất của hệ sinh thái Apple: **Liquid Glass (Kính Lỏng Khúc Xạ)** kết hợp với chiều sâu không gian (Spatial Depth) của visionOS và sự sang trọng, chuẩn mực của iOS Human Interface Guidelines.

### Giá trị cốt lõi:
1. **Materiality & Translucency (Vật liệu & Tính xuyên sáng):** Không phải là một lớp phẳng đơn điệu, giao diện như một tấm kính thạch anh lỏng đa tầng, bắt trọn quang sai và ánh sáng môi trường xung quanh.
2. **Tactile Elegance (Sang trọng tối giản):** Giảm thiểu tối đa tiếng ồn thị giác (visual noise). Mỗi pixel, khoảng trắng (whitespace) và viền phản quang đều có mục đích rõ ràng.
3. **Dynamic Specular Lighting (Phản xạ ánh sáng động):** Ánh sáng phản hồi theo chuyển động của con trỏ chuột, tạo cảm giác bề mặt tương tác thực tế và cao cấp.
4. **Fluid Motion Physics (Vật lý chuyển động mượt mà):** Tận dụng đường cong gia tốc lò xo Apple Spring (`cubic-bezier(0.16, 1, 0.3, 1)`) mang lại sự chuyển động tự nhiên, không giật cục.

---

## 2. HỆ THỐNG MÀU SẮC (COLOR ARCHITECTURE & DYNAMIC PALETTE)

Thiết kế sử dụng nền tối sâu thẳm (Deep Obsidian) để tôn vinh độ rực rỡ và khúc xạ của các tinh thể kính cùng ánh sáng neon mờ ảo.

### 2.1. Nền Không Gian & Chiều Sâu (Background Tokens)
- **Deep Obsidian (Nền chủ đạo):** `#07080A` — Đêm vô cực, giúp khử đục và tăng độ tương phản của kính.
- **Slate Void (Nền phụ / Vùng chuyển):** `#0E1117` — Màu nền chuyển tiếp tạo cảm giác không gian ba chiều.
- **Surface Elevation (Lớp nâng bề mặt):** `#161B26` — Dùng cho các thành phần nổi cố định.

### 2.2. Ánh Sáng Môi Trường (Ambient Glow & Radial Gradients)
Hệ thống đèn nền ẩn (Backlight Emitters) di chuyển chậm ở tầng đáy:
- **Ethereal Indigo:** `rgba(99, 102, 241, 0.18)` (`#6366F1`)
- **Neon Electric Cyan:** `rgba(6, 182, 212, 0.15)` (`#06B6D4`)
- **Hyper Violet:** `rgba(168, 85, 247, 0.16)` (`#A855F7`)
- **Specular White Flare:** `rgba(255, 255, 255, 0.85)` — Điểm sáng cực điểm trên viền thấu kính.

### 2.3. Bảng Màu Chữ (Typography Tokens - Apple Contrast Standard)
- **Primary Text:** `#F5F5F7` (Apple Off-White, 100% opacity) — Độ rõ nét tuyệt đối trên nền tối.
- **Secondary Text:** `#A1A1A6` (Muted Metallic, 70% opacity) — Dành cho mô tả, thông số phụ.
- **Tertiary / Subtitle Text:** `#6E6E73` (Deep Slate Gray, 45% opacity) — Dành cho metadata, date, label.
- **Accent Highlighting:** Gradient Text `linear-gradient(135deg, #FFFFFF 0%, #A5B4FC 50%, #38BDF8 100%)`.

---

## 3. THÔNG SỐ VẬT LIỆU CSS LIQUID GLASS (SPECIFICATIONS & CODE SNIPPETS)

Đây là chuẩn mực cốt lõi tạo nên bản sắc Apple Liquid Glass: sự phối hợp giữa độ nhòe quang học (`backdrop-filter`), viền khúc xạ ánh sáng (refractive border), và đổ bóng lòng (inner specular glow).

### 3.1. Phân Tầng Vật Liệu Kính (Glass Elevation Layers)

| Tầng Vật Liệu | Độ mờ (Backdrop Blur) | Độ trong suốt (Fill Alpha) | Viền khúc xạ (Border) | Đổ bóng đa tầng (Box Shadow) |
| :--- | :--- | :--- | :--- | :--- |
| **Level 1: Base Glass** (Nav, Header, Card phụ) | `blur(20px) saturate(180%)` | `rgba(255, 255, 255, 0.03)` | `1px solid rgba(255, 255, 255, 0.08)` | `inset 0 1px 1px rgba(255, 255, 255, 0.1)` |
| **Level 2: Elevated Glass** (Project Cards, Hero Badge) | `blur(32px) saturate(200%)` | `rgba(255, 255, 255, 0.05)` | Gradient Refraction (Chi tiết mục 3.2) | `inset 0 1px 1px rgba(255, 255, 255, 0.2)`, `0 20px 40px -15px rgba(0,0,0,0.6)` |
| **Level 3: Interactive Glass** (Hover state, Modal, Dock) | `blur(40px) saturate(210%)` | `rgba(255, 255, 255, 0.08)` | `1px solid rgba(255, 255, 255, 0.28)` | `inset 0 1px 2px rgba(255, 255, 255, 0.35)`, `0 30px 60px -12px rgba(99, 102, 241, 0.25)` |

### 3.2. Mã Nguồn CSS Mẫu: Thẻ Kính Đỉnh Cao (`.liquid-glass-card`)

```css
:root {
  /* Dynamic Palette Tokens */
  --bg-obsidian: #07080a;
  --text-primary: #f5f5f7;
  --text-secondary: #a1a1a6;
  --glass-fill: rgba(255, 255, 255, 0.04);
  --glass-fill-hover: rgba(255, 255, 255, 0.08);
  --glass-border-light: rgba(255, 255, 255, 0.16);
  --glass-border-dark: rgba(255, 255, 255, 0.02);
  --specular-glow: rgba(255, 255, 255, 0.25);
  --indigo-glow: rgba(99, 102, 241, 0.2);
}

/* Thẻ kính Liquid Glass chuẩn Apple */
.liquid-glass-card {
  position: relative;
  background: var(--glass-fill);
  border-radius: 24px;
  overflow: hidden;
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
  
  /* Lọc khúc xạ nền cực đại */
  -webkit-backdrop-filter: blur(28px) saturate(190%);
  backdrop-filter: blur(28px) saturate(190%);
  
  /* Viền khúc xạ ánh sáng đa phương (Refraction Border) */
  border: 1px solid transparent;
  background-clip: padding-box;
  
  /* Đổ bóng 3 tầng: Đèn viền nổi đỉnh + Đèn bóng tối sâu + Bóng khối mờ */
  box-shadow: 
    inset 0 1px 1px 0 var(--specular-glow),
    inset 0 -1px 1px 0 rgba(0, 0, 0, 0.4),
    0 20px 40px -15px rgba(0, 0, 0, 0.6);
}

/* Viền Gradient mô phỏng góc chiếu sáng xiên của kính Apple */
.liquid-glass-card::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 24px;
  padding: 1px; /* Chiều dày đường viền khúc xạ */
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.3) 0%,
    rgba(255, 255, 255, 0.03) 40%,
    rgba(255, 255, 255, 0.01) 60%,
    rgba(99, 102, 241, 0.25) 100%
  );
  -webkit-mask: 
    linear-gradient(#fff 0 0) content-box, 
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

/* Vệt sáng quét phản chiếu tương tác (Mouse Specular Reflection Sweep) */
.liquid-glass-card::after {
  content: "";
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(
    circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
    rgba(255, 255, 255, 0.12) 0%,
    rgba(255, 255, 255, 0.03) 25%,
    transparent 60%
  );
  opacity: 0;
  transform: translateZ(0);
  transition: opacity 0.4s ease;
  pointer-events: none;
}

/* Trạng thái Hover: Nâng độ sâu quang học */
.liquid-glass-card:hover {
  transform: translateY(-4px) scale(1.01);
  background: var(--glass-fill-hover);
  box-shadow: 
    inset 0 1px 2px 0 rgba(255, 255, 255, 0.4),
    0 30px 60px -15px rgba(0, 0, 0, 0.8),
    0 0 35px -5px var(--indigo-glow);
}

.liquid-glass-card:hover::after {
  opacity: 1;
}
```

---

## 4. QUY CHUẨN TYPOGRAPHY & KHÔNG GIAN (TYPOGRAPHY & METRICS)

- **Font Family:** `SF Pro Display` (tiêu đề lớn), `SF Pro Text` (nội dung), hệ thống fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
- **Hệ thống phân cấp chữ (Type Scale):**
  - **Large Display (Hero Title):** `clamp(40px, 6vw, 76px)` — Weight: `700 (Bold)`, Tracking: `-0.03em`, Line-height: `1.05`.
  - **Section Headline (H2):** `clamp(28px, 4vw, 44px)` — Weight: `600 (Semibold)`, Tracking: `-0.02em`, Line-height: `1.15`.
  - **Card Title (H3):** `22px – 26px` — Weight: `600`, Tracking: `-0.015em`.
  - **Body Text:** `16px – 17px` — Weight: `400 (Regular)`, Tracking: `-0.005em`, Line-height: `1.6`.
  - **Micro Label / Badge:** `12px – 13px` — Weight: `500 (Medium)`, Tracking: `+0.04em` (Uppercase).
- **Corner Radii (Độ bo góc):** Chuẩn Squircle của Apple (`border-radius: 28px` cho thẻ card, `16px` cho button/pill, `9999px` cho status badge).

---

## 5. CẤU TRÚC TRANG CHI TIẾT (PAGE ARCHITECTURE — 4 SECTIONS)

```
+--------------------------------------------------------------+
| 0. FLOATING GLASS NAVIGATION DOCK (Blur: 32px, Sticky Top)   |
+--------------------------------------------------------------+
| 1. HERO SECTION                                              |
|    - Ambient Liquid Orb (Indigo / Cyan Canvas Animation)     |
|    - Live Status Glass Badge: "Available for Q1 Projects"    |
|    - Grand Monolithic Headline & Signature Bio               |
|    - Liquid Action Buttons & Dynamic Resume Pill             |
+--------------------------------------------------------------+
| 2. ABOUT & CORE COMPETENCIES                                 |
|    - Asymmetric Bento Grid Architecture                      |
|    - Personal Philosophy Statement (Frosted Quote Plate)     |
|    - Interactive Glass Skill Chips & Impact Counters         |
+--------------------------------------------------------------+
| 3. FEATURED PROJECTS (DỰ ÁN TIÊU BIỂU)                       |
|    - Dynamic Glass Project Tiles (Specular Cursor Sweep)     |
|    - 3D Depth Hover Tilt with Framer / Pure CSS Parallax     |
|    - Live Prototype Link & Tech Stack Tags                   |
+--------------------------------------------------------------+
| 4. PROFESSIONAL CONTACT (THÔNG TIN LIÊN HỆ)                  |
|    - Ultra-Refined Contact Portal                            |
|    - One-Click Fast Copy Email Chip with Haptic Feedback     |
|    - Glass Inquiry Form with Ambient Field Focus             |
|    - Minimalist Apple-style Copyright & Signature            |
+--------------------------------------------------------------+
```

---

### PHẦN 1: HERO SECTION — LỜI CHÀO ẤN TƯỢNG & TIÊU ĐỀ NGHỀ NGHIỆP

**Mục tiêu:** Tạo nên ấn tượng choáng ngợp ngay trong 3 giây đầu tiên với chiều sâu không gian, hiệu ứng ánh sáng lơ lửng và sự định vị đẳng cấp.

#### Các thành phần chính:
1. **Ambient Light Canvas:**
   - 2 quả cầu sáng mờ lơ lửng chuyển động chậm (`filter: blur(90px)`): một quả cầu Indigo ở góc trên bên trái, một quả cầu Neon Cyan ở giữa bên phải.
2. **Glass Status Indicator (Pill Badge):**
   - Đặt trên cùng của Hero.
   - Bo góc tròn (`border-radius: 9999px`), nền kính trong (`rgba(255,255,255,0.06)`).
   - Đèn xanh ngọc phát xung nhịp (`pulsing emerald beacon`): `● Available for visionary projects & leadership roles`.
3. **Tiêu đề đinh cao (Grand Headline):**
   - Dòng 1: *"Xin chào, tôi là [Họ và Tên]"* (Typography tinh tế, font màu xám kim loại).
   - Dòng 2 & 3: *"Kiến tạo Trải nghiệm Số Hoàn mỹ thông qua Nghệ thuật & Công nghệ."*
   - Kỹ thuật: Phủ gradient vàng trắng bạc (`Silver-Chrome Gradient Text`) với kỹ thuật `background-clip: text`.
4. **Mô tả chức danh & Triết lý nghề nghiệp:**
   - Subtitle 2 câu ngắn gọn, súc tích nêu rõ vị trí: *Lead Product Designer / Creative Technologist* kết hợp năng lực kỹ thuật và tư duy thẩm mỹ chuẩn mực.
5. **Cụm Nút Hành Động (Liquid CTA Matrix):**
   - **Primary Button ("Khám phá Dự án"):** Nút bấm hiệu ứng gương nước bóng bẩy với đường viền lấp lánh và mũi tên vi chuyển động (`transition: transform 0.3s ease`).
   - **Secondary Button ("Trò chuyện ngay"):** Nút kính mờ trong suốt (`Ghost Glass`), chỉ nổi bật viền khi hover.

---

### PHẦN 2: GIỚI THIỆU & KỸ NĂNG CỐT LÕI (ABOUT & CORE COMPETENCIES)

**Mục tiêu:** Truyền tải năng lực chuyên môn và tư duy thiết kế hệ thống thông qua bố cục **Bento Grid** hiện đại, phá vỡ cấu trúc danh sách nhàm chán.

#### Cấu trúc Bento Grid:
1. **Khối Giới Thiệu Bản Thân (Hero Bento Box - 8 Cột):**
   - Chứa chân dung nghệ thuật phủ kính mờ nhẹ ở góc hoặc typographic story.
   - Đoạn văn tuyên ngôn ngắn gọn: Cách tiếp cận sản phẩm từ điểm chạm vi mô (micro-interactions) đến kiến trúc vĩ mô (design systems).
   - 3 chỉ số vàng (Metrics Chips):
     - `8+ Năm`: Kiến tạo sản phẩm quy mô triệu người dùng.
     - `99.9%`: Độ chuẩn xác trong hiện thực hóa thiết kế (Design-to-Code Fidelity).
     - `Top 1%`: Tiêu chuẩn thẩm mỹ và khả năng tối ưu hiệu năng.
2. **Khối Kỹ Năng Kỹ Thuật & Thiết Kế (Tech Matrix - 4 Cột):**
   - **Nhóm Design:** Design Systems, Spatial UI (visionOS), Micro-interactions, Typography, Design Tokens, Prototyping.
   - **Nhóm Engineering:** React / Next.js, TypeScript, TailwindCSS, CSS Hardware Acceleration, Three.js / WebGL, Framer Motion.
   - **Hình thức thể hiện:** Mỗi kỹ năng là một **Frosted Glass Pill** (viên thuốc kính mờ). Khi di chuột vào, vệt sáng cyan/indigo nhẹ nhàng sáng bừng lên dưới con trỏ.

---

### PHẦN 3: DỰ ÁN TIÊU BIỂU (FEATURED PROJECTS)

**Mục tiêu:** Trình diễn các tác phẩm đỉnh cao nhất với hiệu ứng kính khúc xạ và tương tác ánh sáng vật lý phản xạ theo tọa độ chuột (`mousemove`).

#### Chi tiết tương tác thẻ dự án (Glass Project Showcase):
1. **Lưới hiển thị:** 2 Cột so le (Asymmetrical 2-Column Grid) để tạo nhịp điệu đọc thoải mái.
2. **Cấu trúc bên trong thẻ:**
   - **Khung Preview Hình ảnh (Visual Display):** Bo góc `20px`, phủ một lớp gradient mỏng chống chói. Khi hover, hình ảnh phóng to nhẹ (`scale: 1.04`, thời gian `0.8s cubic-bezier(0.16, 1, 0.3, 1)`).
   - **Nhãn phân loại (Glass Badge):** Tag danh mục như `Fintech Platform`, `AI Operating System`, `Spatial App`.
   - **Tiêu đề & Câu chuyện giải pháp:** Tên dự án in đậm, đi kèm 2 dòng tóm tắt bài toán thiết kế và kết quả kinh doanh đạt được.
   - **Bộ thẻ công nghệ sử dụng:** Nhãn nhỏ trong suốt thể hiện stack công nghệ.
   - **Nút "Xem Chi Tiết / Trải Nghiệm":** Kèm icon mũi tên chéo `↗` xoay 45 độ mượt mà khi hover.
3. **Hiệu ứng khúc xạ độc quyền (Specular Reflection Sweep):**
   - Áp dụng JavaScript tính toán vị trí con trỏ chuột `(e.clientX, e.clientY)` cập nhật trực tiếp vào CSS Variables `--mouse-x` và `--mouse-y`.
   - Tấm kính sẽ phản chiếu vệt sáng tròn lướt theo tay người dùng hệt như cầm một thiết bị bằng kính cao cấp dưới ánh đèn phòng.

---

### PHẦN 4: THÔNG TIN LIÊN HỆ CHUYÊN NGHIỆP (PROFESSIONAL CONTACT PORTAL)

**Mục tiêu:** Đóng lại hành trình trải nghiệm bằng một điểm chạm kết nối đầy ấn tượng, trang nhã, xóa tan mọi rào cản liên lạc.

#### Các thành phần chính:
1. **Cổng Kết Nối Bằng Kính (Elevated Glass Terminal):**
   - Khung kính trung tâm kích thước lớn (`border-radius: 32px`, `backdrop-filter: blur(40px)`).
   - Tiêu đề mời gọi: *"Hãy cùng nhau tạo nên điều kỳ diệu tiếp theo."*
   - Mô tả gợi mở cơ hội hợp tác: Nhận các dự án tư vấn chiến lược thiết kế, diễn thuyết và vị trí lãnh đạo sáng tạo.
2. **Tính Năng Sao Chép Email 1-Chạm (Interactive Copy Chip):**
   - Hiển thị địa chỉ email chuyên nghiệp trên nền kính mờ.
   - Tích hợp nút *"Sao chép"* kèm hiệu ứng phản hồi xúc giác thị giác (Visual Haptics): Khi click, nhãn chuyển sang trạng thái xanh ngọc `Đã sao chép! ✓` trong 2 giây.
3. **Kênh Xã Hội Chuyên Nghiệp (Social Connection Dock):**
   - Thiết kế mô phỏng thanh Dock macOS lơ lửng:
     - **GitHub:** Liên kết mã nguồn và đóng góp mã nguồn mở.
     - **LinkedIn:** Hồ sơ năng lực và chứng thực nghề nghiệp.
     - **X / Twitter:** Tư duy, góc nhìn thiết kế và công nghệ.
     - **Figma / Dribbble:** Portfolio thiết kế trực quan.
   - Các icon làm bằng SVG sắc nét, có hiệu ứng phóng to cục bộ (`Dock magnification effect`) khi rê chuột qua.
4. **Chân Trang Bản Quyền (Apple-Style Colophon):**
   - Dòng chữ tối giản ở đáy trang: *Designed with precision in California & Saigon. Powered by Liquid Glass Architecture. © 2026. All rights reserved.*

---

## 6. QUY TẮC HIỆU ỨNG ĐỘNG & VẬT LÝ TƯƠNG TÁC (MICRO-INTERACTIONS & MOTION)

Tất cả chuyển động trên trang phải tuân thủ nghiêm ngặt chuẩn mực của Apple: **Không bao giờ làm người dùng phải chờ đợi, nhưng luôn mang lại cảm giác mượt mà vô tận.**

1. **Timing Functions (Đường cong gia tốc):**
   - Chuẩn tương tác Apple: `cubic-bezier(0.16, 1, 0.3, 1)` (Gia tốc nhanh lúc đầu, hãm phanh cực kỳ êm ái ở cuối).
   - Thời lượng chuyển động (Duration):
     - Hover button / Micro-interaction: `250ms – 350ms`.
     - Card Elevation / Modal Transition: `500ms – 600ms`.
     - Ambient Background Orb Drift: `15s – 25s` (Lặp vô tận, êm ả).
2. **Scroll-Driven Reveal (Xuất hiện theo thanh cuộn):**
   - Các phân đoạn trượt lên nhẹ nhàng (`translateY(24px) -> translateY(0px)`) kết hợp mờ ảo tăng dần (`opacity: 0 -> 1`) khi cuộn vào viewport.
3. **Con trỏ tùy biến (Magnetic Cursor Glow - Tuỳ chọn):**
   - Một quầng sáng mờ bán kính `300px` chạy theo con trỏ chuột khắp toàn trang web, làm bừng sáng nhẹ các đường viền kính khi lướt qua.

---

## 7. KHẢ NĂNG TIẾP CẬN & TỐI ƯU HÓA HIỆU NĂNG (A11Y & OPTIMIZATIONS)

Một thiết kế đẳng cấp của Apple bắt buộc phải đảm bảo hiệu năng 60–120 FPS trên màn hình ProMotion và thân thiện với mọi người dùng.

1. **Tương Phản Màu Sắc (WCAG 2.1 AA/AAA Compliance):**
   - Tất cả văn bản đọc đều đạt tỷ lệ tương phản tối thiểu `4.5:1` so với nền kính mờ phía sau.
   - Đối với các đoạn text đặt trên vùng chuyển màu sáng, tự động kích hoạt nền phụ bán trong suốt để bảo toàn độ dễ đọc.
2. **Dự Phòng Cho Trình Duyệt & Phần Cứng (Hardware Fallback):**
   - Sử dụng `@supports not (backdrop-filter: blur(20px))` để cung cấp lớp nền thay thế: `rgba(14, 17, 23, 0.95)` cho các trình duyệt cũ.
3. **Tôn Trọng Cài Đặt Người Dùng (Reduced Motion):**
   ```css
   @media (prefers-reduced-motion: reduce) {
     *, *::before, *::after {
       animation-duration: 0.01ms !important;
       animation-iteration-count: 1 !important;
       transition-duration: 0.01ms !important;
       scroll-behavior: auto !important;
     }
   }
   ```
4. **Tối Ưu Hóa GPU (Hardware Acceleration):**
   - Mọi phần tử kính chuyển động đều sử dụng `will-change: transform, box-shadow` và `transform: translateZ(0)` để đưa quá trình render lên GPU, chống giật khung hình.

---

## 8. LỘ TRÌNH HIỆN THỰC HÓA (IMPLEMENTATION CHECKLIST)

- [ ] **Giai đoạn 1:** Khởi tạo cấu trúc HTML5 ngữ nghĩa và import bộ biến CSS tokens (mục 3).
- [ ] **Giai đoạn 2:** Dựng khung nền Ambient Canvas với ánh sáng lơ lửng và thanh điều hướng Liquid Glass.
- [ ] **Giai đoạn 3:** Xây dựng Hero Section với tiêu đề Typography kích thước lớn và Status Badge.
- [ ] **Giai đoạn 4:** Lắp ráp Bento Grid cho Giới thiệu & Kỹ năng cốt lõi.
- [ ] **Giai đoạn 5:** Tạo thẻ Dự án tiêu biểu với logic JavaScript bắt tọa độ vệt sáng `mousemove`.
- [ ] **Giai đoạn 6:** Hoàn thiện Contact Portal, nút sao chép email một chạm và Social Dock.
- [ ] **Giai đoạn 7:** Kiểm thử phản hồi trên các thiết bị (iPhone, iPad, MacBook Pro Retina) và tối ưu độ mượt 120Hz.

---
*Tài liệu chuẩn mực này được thiết kế để làm kim chỉ nam phát triển toàn bộ giao diện của dự án Portfolio.*
