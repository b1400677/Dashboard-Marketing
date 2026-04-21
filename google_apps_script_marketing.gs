/**
 * ============================================================
 *  MRT · MARKETING ANALYTICS DASHBOARD – Apps Script Web API
 * ============================================================
 *
 *  Đọc dữ liệu marketing từ Google Sheet, trả JSON cho dashboard.
 *
 *  SHEETS MONG ĐỢI (đúng 6 sheet, đúng tên):
 *   1. dim_channels
 *   2. dim_campaigns
 *   3. fact_daily_performance
 *   4. fact_funnel_monthly
 *   5. fact_content_pieces
 *   6. summary_by_channel
 *
 *  HƯỚNG DẪN DEPLOY — xem README_MARKETING.md
 *  ============================================================
 */

function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    const payload = {
      dim_channels:            readSheet(ss, 'dim_channels'),
      dim_campaigns:           readSheet(ss, 'dim_campaigns'),
      fact_daily_performance:  readSheet(ss, 'fact_daily_performance'),
      fact_funnel_monthly:     readSheet(ss, 'fact_funnel_monthly'),
      fact_content_pieces:     readSheet(ss, 'fact_content_pieces'),
      summary_by_channel:      readSheet(ss, 'summary_by_channel'),
      meta: {
        source: 'google_sheets_live',
        spreadsheet_name: ss.getName(),
        company: 'Mekong Retail',
        last_updated: new Date().toISOString(),
        total_records: 0
      }
    };

    payload.meta.total_records = payload.fact_daily_performance.length;

    // Auto-derive month from date for daily performance (in case user edits date)
    payload.fact_daily_performance.forEach(r => {
      if (r.date && typeof r.date === 'string' && r.date.length >= 7) {
        r.month = r.date.substring(0, 7);
      }
    });

    return ContentService
      .createTextOutput(JSON.stringify(payload))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({
        error: true,
        message: err.message,
        stack: err.stack
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}


function readSheet(spreadsheet, sheetName) {
  const sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Không tìm thấy sheet: "' + sheetName + '". Kiểm tra lại tên sheet.');
  }

  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  const headers = values[0].map(h => String(h).trim());
  const rows = values.slice(1);

  return rows.map(row => {
    const obj = {};
    headers.forEach((key, idx) => {
      let v = row[idx];
      if (v instanceof Date) {
        v = Utilities.formatDate(v, 'UTC', 'yyyy-MM-dd');
      }
      if (v === null || v === undefined) v = '';
      obj[key] = v;
    });
    return obj;
  });
}


/**
 * Test function — chạy trong Apps Script editor để verify
 */
function testReadData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = ['dim_channels', 'dim_campaigns', 'fact_daily_performance',
                  'fact_funnel_monthly', 'fact_content_pieces', 'summary_by_channel'];
  sheets.forEach(name => {
    try {
      const data = readSheet(ss, name);
      Logger.log('✓ ' + name + ': ' + data.length + ' rows');
      if (data.length > 0) Logger.log('  Columns: ' + Object.keys(data[0]).join(', '));
    } catch (err) {
      Logger.log('✗ ' + name + ': ' + err.message);
    }
  });
}


/**
 * Compute marketing KPIs for quick review
 */
function computeMarketingKPIs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const perf = readSheet(ss, 'fact_daily_performance');

  let spend = 0, rev = 0, imp = 0, clk = 0, conv = 0;
  perf.forEach(r => {
    spend += Number(r.spend_vnd || 0);
    rev += Number(r.revenue_vnd || 0);
    imp += Number(r.impressions || 0);
    clk += Number(r.clicks || 0);
    conv += Number(r.conversions || 0);
  });

  Logger.log('=== MARKETING KPIs ===');
  Logger.log('Total spend:       ' + (spend/1e9).toFixed(2) + ' tỷ VND');
  Logger.log('Total revenue:     ' + (rev/1e9).toFixed(2) + ' tỷ VND');
  Logger.log('ROAS:              ' + (rev/spend).toFixed(2) + 'x');
  Logger.log('Total impressions: ' + (imp/1e6).toFixed(1) + 'M');
  Logger.log('Total clicks:      ' + (clk/1e3).toFixed(1) + 'k');
  Logger.log('CTR:               ' + (clk/imp*100).toFixed(2) + '%');
  Logger.log('CVR:               ' + (conv/clk*100).toFixed(2) + '%');
  Logger.log('CAC:               ' + (spend/conv).toLocaleString() + ' VND/customer');
  Logger.log('Total customers:   ' + conv.toLocaleString());
}


/**
 * Audit: flag campaigns with poor ROAS (< 1.5x) for review
 */
function auditLowROASCampaigns() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const perf = readSheet(ss, 'fact_daily_performance');
  const campaigns = readSheet(ss, 'dim_campaigns');

  const byCamp = {};
  perf.forEach(r => {
    if (!byCamp[r.campaign_id]) byCamp[r.campaign_id] = { spend: 0, rev: 0 };
    byCamp[r.campaign_id].spend += Number(r.spend_vnd || 0);
    byCamp[r.campaign_id].rev += Number(r.revenue_vnd || 0);
  });

  Logger.log('=== LOW ROAS CAMPAIGNS (< 1.5x) ===');
  const lowCamps = [];
  Object.entries(byCamp).forEach(([id, m]) => {
    if (m.spend > 10_000_000) {  // Only meaningful spend
      const roas = m.rev / m.spend;
      if (roas < 1.5) {
        const c = campaigns.find(c => c.campaign_id === id);
        lowCamps.push({ name: c?.campaign_name || id, spend: m.spend, roas });
      }
    }
  });
  lowCamps.sort((a, b) => a.roas - b.roas);
  lowCamps.slice(0, 20).forEach(c => {
    Logger.log('  ' + c.name.substring(0, 50) + ' — ROAS ' + c.roas.toFixed(2) + 'x, spend ' + (c.spend/1e6).toFixed(0) + 'tr');
  });
}
