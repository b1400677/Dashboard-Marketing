# 📈 MRT · Marketing Analytics Dashboard

Bộ công cụ phân tích hiệu quả marketing đa kênh cho công ty giả lập **Mekong Retail (MRT)** — thay thế Power BI / Google Looker Studio.

> ⚠️ **Dữ liệu**: 10 channels · 86 campaigns · 1,490 daily records là **dữ liệu giả lập do Claude tạo** (seed 555). Công ty "Mekong Retail" là fictional. Cấu trúc schema áp dụng được cho data thật từ Google Ads / Meta Business Manager / TikTok Ads / v.v.

---

## 📦 Files

| File | Vai trò |
|------|---------|
| `dashboard_marketing.html` | Dashboard với 4 KPI + 4 mini KPI + 6 biểu đồ + content table |
| `google_apps_script_marketing.gs` | API đọc dữ liệu từ Google Sheets |
| `marketing_data.xlsx` | Dữ liệu (6 sheets star schema) |
| `README_MARKETING.md` | File này |

---

## 🏢 Về công ty giả lập — Mekong Retail (MRT)

| Thông tin | Giá trị |
|-----------|---------|
| Ngành | E-commerce & Omnichannel Retail |
| Product categories | Fashion, Lifestyle, Home |
| Founded | 2019-08-22 |
| **Tổng chi phí marketing (15 tháng)** | **103.05 tỷ VND** |
| **Doanh thu thu hồi** | **425.87 tỷ VND** |
| **ROAS** | **4.13x** (chuẩn e-commerce 3-5x) |
| CAC | 202,211 VND/customer |
| Total customers | 509,597 |
| Total impressions | 899M |
| CTR | 2.15% |
| CVR | 2.64% |

---

## 🗄️ Database Schema (Star Schema · 6 sheets)

```
  ┌──────────────────┐     ┌────────────────────────┐
  │  dim_channels    │     │   dim_campaigns        │
  │  (10 channels)   │     │   (86 campaigns)       │
  │  - channel_id    │     │   - campaign_id (PK)   │
  │  - type          │     │   - channel_id (FK)    │
  │  - platform      │     │   - objective          │
  │  - funnel_stage  │     │   - budget             │
  └────────┬─────────┘     └──────────┬─────────────┘
           │                          │
           │ 1:N                      │ 1:N
           └──────────┬───────────────┘
                      ▼
         ┌───────────────────────────────┐
         │  fact_daily_performance       │ ← Main fact (1,490 rows)
         │  - date × campaign            │
         │  - impressions, clicks        │
         │  - spend, conversions         │
         │  - revenue                    │
         └───────────────────────────────┘

         ┌───────────────────────────────┐
         │  fact_funnel_monthly          │
         │  - month × channel            │
         │  - Impressions → Clicks →     │
         │    Visitors → Leads → MQL →   │
         │    SQL → Customers            │
         └───────────────────────────────┘

         ┌───────────────────────────────┐      ┌─────────────────────┐
         │  fact_content_pieces          │      │  summary_by_channel │
         │  - 30 content items           │      │  Pre-aggregated     │
         │  - Blog/Video/Social/LP/Email │      │  - ROAS, CAC        │
         │  - views, engagement, revenue │      │  - CTR, CVR         │
         └───────────────────────────────┘      └─────────────────────┘
```

### Chi tiết 6 sheet

#### 1. `dim_channels` (10 channels)

| Channel | Type | Platform | Funnel stage |
|---------|------|----------|-------------|
| Google Search Ads | Paid | Google | Bottom |
| Google Shopping Ads | Paid | Google | Bottom |
| Facebook Ads | Paid | Meta | Mid |
| Instagram Ads | Paid | Meta | Top |
| TikTok Ads | Paid | TikTok | Top |
| YouTube Ads | Paid | Google | Top |
| Influencer / KOL | Paid | Multiple | Mid |
| Email Marketing | Owned | In-house | Bottom |
| SEO / Organic | Organic | Google | Top |
| Affiliate / Referral | Paid | Network | Bottom |

#### 2. `dim_campaigns` (86 campaigns)
- **Evergreen campaigns**: chạy liên tục trên các kênh chính (Google Search, Shopping, Facebook, Email)
- **Seasonal campaigns**: bám theo sự kiện VN (Tết, Valentine, 8/3, 30/4, Black Friday, 11.11, 12.12, 20/10...)
- **Influencer campaigns**: 1-2 campaign/tháng

Columns: `campaign_id | campaign_name | channel_id | campaign_type | objective | start_date | end_date | duration_days | status | total_budget_vnd`

Objectives: Brand Awareness · Lead Generation · Conversion/Sales · Retargeting · App Install

#### 3. `fact_daily_performance` (1,490 rows) — **Main fact**

Granularity: date × campaign.

| Column | Mô tả |
|--------|-------|
| perf_id | PK |
| date | Ngày cụ thể |
| month | YYYY-MM (auto-derived) |
| campaign_id | FK |
| channel_id | FK |
| impressions | Lượt hiển thị |
| clicks | Lượt nhấp |
| spend_vnd | Chi phí (VND) |
| conversions | Số đơn hàng/chuyển đổi |
| revenue_vnd | Doanh thu (VND) |

#### 4. `fact_funnel_monthly` (110 rows)

Funnel đầy đủ theo tháng × channel:

```
Impressions → Clicks → Visitors → Leads → MQLs → SQLs → Customers
```

| Stage | Định nghĩa |
|-------|-----------|
| Impressions | Lượt hiển thị quảng cáo |
| Clicks | Người dùng click ad |
| Visitors | Người vào website |
| Leads | Đăng ký email/form |
| MQLs | Marketing Qualified Leads (có engagement) |
| SQLs | Sales Qualified Leads (sẵn sàng mua) |
| Customers | Khách hàng đã mua |

#### 5. `fact_content_pieces` (30 content items)

Content marketing assets:
- **Blog** (10): Bài viết thời trang, hướng dẫn
- **Video** (7): Try-on haul, unbox, KOL talks
- **Social Post** (5): Stories, Reels, Carousels
- **Landing Page** (4): Campaign pages
- **Email** (4): Newsletters, cart recovery

Columns: `content_id | title | content_type | published_date | views | engagement_rate_pct | avg_time_seconds | conversions | revenue_vnd`

#### 6. `summary_by_channel` (9 rows)
Pre-aggregated per channel với đầy đủ metrics.

---

## 🚀 Cách dùng

### Option 1: Standalone
Mở `dashboard_marketing.html` → chạy ngay với 1,490 daily records.

### Option 2: Kết nối Google Sheets
1. Upload `marketing_data.xlsx` → Google Sheets → **Save as Google Sheets**
2. Extensions → Apps Script → paste `google_apps_script_marketing.gs`
3. Deploy → Web app → Execute as Me / Access **Anyone**
4. Copy URL → dán vào dashboard → Refresh

### 🌟 Apps Script đặc biệt

- **Auto-derive month**: khi user sửa `date`, tự động update `month` column
- **Hàm audit `auditLowROASCampaigns()`**: liệt kê các chiến dịch có ROAS < 1.5x để review cắt spend
- **Hàm `computeMarketingKPIs()`**: log tổng các KPI ra Logger

---

## 📊 KPI & Biểu đồ

### 4 KPI Cards chính

| KPI | Công thức | Benchmark |
|-----|-----------|-----------|
| **Tổng chi phí marketing** | SUM(spend_vnd) | Kèm TB/tháng |
| **Doanh thu thu hồi** | SUM(revenue_vnd) | Kèm Profit (Rev – Spend) |
| **ROAS** | Revenue / Spend | ✓ ≥4x / ○ 2.5-4x / ✗ <2.5x |
| **CAC** | Spend / Conversions | Kèm LTV/CAC ratio |

### 4 Mini KPIs

- **Impressions**: tổng lượt hiển thị
- **CTR**: Click-Through Rate %
- **Conversion Rate**: CVR %
- **Total Customers**: tổng số khách hàng acquired

### 6 Biểu đồ

#### 1. **Chi phí & doanh thu theo tháng** (bar + line combo)
- Cột xanh đậm: Chi phí marketing
- Cột xanh lá: Doanh thu
- Đường cam: **ROAS** trên trục phụ
- Dễ nhìn seasonality: Tết/Black Friday spike

#### 2. **Phân bổ ngân sách theo kênh** (doughnut)
- Channel mix % tổng spend
- Identify kênh nào ngốn ngân sách nhiều nhất

#### 3. **Customer Acquisition Funnel** (visual bars)
```
Impressions           ████████████████████████████ 899M
  ↓ 2.15% CTR
Clicks                ██████ 19M
  ↓ (100% - same as clicks)
Visitors              ██████ 19M
  ↓ ~12% lead rate
Leads                 █ 2.3M
  ↓ ~42% to MQL
MQLs                  █ 960k
  ↓ ~48% to SQL
SQLs                  ▌ 460k
  ↓ ~110% (multi-touch)
Customers             ▌ 510k
```
Shows cumulative conversion % and step-by-step %.

#### 4. **Top chiến dịch theo ROAS** (scrollable list)
- 86 campaigns sắp xếp giảm dần ROAS
- Color code: xanh ≥4x / xanh dương 2-4x / đỏ <2x
- Hiển thị: name, objective, channel, spend → revenue

#### 5. **Hiệu suất theo kênh** (bubble chart)
- **X**: CTR %
- **Y**: Conversion Rate %
- **Size**: Spend volume
- Identify kênh nào: vừa CTR cao (ad creative tốt) vừa CVR cao (targeting tốt)

#### 6. **ROAS & CAC theo kênh** (bar + line combo)
- Cột: ROAS
- Đường: CAC
- Thấy ngay kênh nào ROAS cao nhưng CAC cũng cao? (scalability issue)

### 📋 Top content table

Cột: ID · Tiêu đề · Loại · Views · Engagement (bar) · Conversions · Revenue

Sort theo Revenue giảm dần. Dễ nhìn content nào perform tốt nhất.

### Bộ lọc (4 filters)

- **Kênh**: 10 channels cụ thể
- **Channel type**: Paid / Organic / Owned
- **Objective**: Brand Awareness / Lead Gen / Conversion / Retargeting / App Install
- **Period**: Toàn bộ / YTD 2025 / 2024 / 6 tháng / Q1 2025

---

## 🎯 Use cases thực tế

### 1. Weekly marketing review
- Filter period = "Q1 2025" hoặc "6 tháng gần nhất"
- Xem ROAS trend: tăng hay giảm?
- Channel nào đang drop performance → investigate

### 2. Budget reallocation
- Channel mix chart: Instagram spend 10%, ROAS 1.88x
- Google Search spend 22%, ROAS 10.74x
- → Shift 30-40% budget từ IG → Google Search?

### 3. Campaign optimization
- Sort campaigns by ROAS
- Top 5 campaigns: tăng budget (scale)
- Bottom 5 campaigns (ROAS <1x): pause hoặc refresh creative

### 4. Channel performance analysis
- Bubble chart: TikTok CTR thấp nhưng CVR ok → thử tối ưu creative (CTR)
- Email CTR cao (~12%) và CVR cao (~7%) → tăng frequency, mở rộng list

### 5. Funnel leak diagnosis
- Visitors → Leads chỉ 12% → landing page conversion kém?
- MQL → SQL chỉ 42% → lead qualification process cần cải thiện?
- SQL → Customer 110% → multi-touch attribution (customer mua nhưng không từ SQL source)

### 6. Content ROI
- Video "Try-on haul Tết 2025" có revenue cao nhất → invest thêm vào video content
- Blog post nào có engagement cao → convert thành landing page?

---

## 📈 Benchmarks ngành E-commerce VN

| Metric | Benchmark | MRT data |
|--------|-----------|----------|
| Blended ROAS | 3-5x | **4.13x** ✓ |
| Google Search ROAS | 5-15x | **10.74x** ✓ |
| Facebook ROAS | 2-4x | **3.00x** ✓ |
| CTR (search) | 3-6% | **4-6%** ✓ |
| CTR (social) | 0.8-2% | **~1.5%** ✓ |
| CVR e-commerce | 1-3% | **2.64%** ✓ |
| Email open rate | 15-25% | 15-25% ✓ |
| Email CTR | 2-5% | 8-18% ✓ (high-quality list) |
| CAC/AOV ratio | 0.2-0.5 | **~0.25** ✓ |

---

## ⚠️ Lưu ý khi áp dụng cho data thật

1. **Multi-touch attribution**: Dashboard này dùng last-click model. Thực tế nên dùng data-driven attribution (Google Ads) hoặc Shapley value (advanced)
2. **Cross-platform dedup**: Customer có thể click Facebook ad + Google Search trước khi mua → tránh double-count conversions
3. **ROAS vs ROI**: ROAS chưa trừ COGS và OpEx. Real profitability = (Revenue × Gross Margin) - Spend
4. **LTV**: CAC nên được so với LTV, không chỉ first-purchase revenue
5. **Incrementality**: Một phần doanh thu sẽ xảy ra ngay cả không có ads (organic brand demand) → cần incrementality test
6. **Seasonality**: Tết và Black Friday boost đều 40-50%, đừng compare tháng 3 với tháng 11 trực tiếp
7. **Bảo mật**: Marketing spend data là competitive intelligence — bảo vệ kỹ

---

## 🔄 So sánh với tools marketing phổ biến

| Tool | Function | Chi phí | vs Dashboard này |
|------|----------|---------|------------------|
| Google Looker Studio | Free BI | Free | Equivalent, cần cấu hình |
| Google Analytics 4 | Web analytics | Free | Different focus (web only) |
| Facebook Ads Manager | Native | Free | Single channel |
| Supermetrics | Data connector | $$$ | Helpful to pull data → Sheet |
| Funnel.io | Data pipeline | $$$ | Helpful preprocessing |
| Mixpanel | Product analytics | $$ | Different scope |
| **Dashboard này** | **Cross-channel view** | **Free** | **Good for SME/mid-market** |

**Workflow đề xuất** cho company thật:
1. Dùng **Supermetrics** hoặc **Funnel.io** pull data từ Google Ads / Meta / TikTok về Google Sheets (auto hàng ngày)
2. Dashboard này đọc từ Sheet đó qua Apps Script
3. Team marketing mở dashboard để daily/weekly review

---

**Tóm lại**: Dashboard Marketing đầy đủ với 4 KPI chính + 4 mini KPI + 6 biểu đồ chuyên ngành (bao gồm **Funnel visualization** đặc trưng marketing), content performance table, bubble chart CTR vs CVR. Bộ 10 channels bám sát thực tế e-commerce VN 2025 (Google, Meta, TikTok, KOL, Email, SEO, Affiliate). Dữ liệu giả lập theo benchmark ngành. Apps Script có audit function cho low-ROAS campaigns. Áp dụng được cho mọi e-commerce/D2C brand ở VN.
