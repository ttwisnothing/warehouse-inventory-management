using Dapper;
using System.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using warehouse_server.Data;
using warehouse_server.Dtos;
using warehouse_server.Models;

namespace warehouse_server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ExportController : Controller
    {
        private readonly AppDbContext _liveContext;
        private readonly DbDevContext _devContext;

        public ExportController(AppDbContext liveContext, DbDevContext devContext)
        {
            _liveContext = liveContext;
            _devContext = devContext;
        }

        [HttpPost("create/export-record")]
        public async Task<IActionResult> CreateExportRecord([FromBody] ExportCreateDto dto)
        {
            try
            {
                var exportRecord = new Export
                {
                    PoNumber = dto.PoNumber,
                    Item = dto.Item,
                    Description = dto.Description,
                    QtyLabel = dto.QtyLabel,
                    OrderNumber = dto.OrderNumber,
                    CoLine = dto.CoLine,
                    Status = dto.Status,
                    LabelNumber = dto.LabelNumber,
                    MaxLabel = dto.MaxLabel,
                    Username = dto.Username,
                    ScanDate = dto.ScanDate,
                    CustCode = dto.CustCode
                };
                _devContext.Exports.Add(exportRecord);
                await _devContext.SaveChangesAsync();
                return Ok(new { Message = "Export record created successfully", ExportId = exportRecord.Id });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = "An error occurred while creating the export record", Error = ex.Message });
            }
        }

        [HttpGet("get/export-records")]
        public async Task<ActionResult> GetExportRecords(
            [FromQuery] DateTime fromDate,
            [FromQuery] DateTime toDate,
            [FromQuery] string? custCode)
        {
            const string sql = @"
                WITH cte AS (
                    SELECT 
                        po_number,
                        item,
                        description,
                        qty_label,
                        order_number,
                        co_line,
                        status,
                        label_number,
                        max_label,
                        username,
                        scan_date,
                        cust_code,
                        SUM(qty_label) OVER (
                            PARTITION BY po_number, item, order_number, co_line
                        ) AS sum_qty_label,
                        ROW_NUMBER() OVER (
                            PARTITION BY po_number, item, order_number, co_line
                            ORDER BY label_number DESC
                        ) AS rn,
                        MAX(CASE WHEN status = N'ครบแล้ว' THEN 1 ELSE 0 END) OVER (
                            PARTITION BY po_number, item, order_number, co_line
                        ) AS has_completed
                    FROM ST_Check_Export
                    WHERE CAST(scan_date AS date) BETWEEN @FromDate AND @ToDate
                      AND (@CustCode IS NULL OR cust_code = @CustCode)
                )
                SELECT
                    po_number     AS PoNumber,
                    item          AS Item,
                    description   AS Description,
                    sum_qty_label AS SumQtyLabel,
                    order_number  AS OrderNumber,
                    co_line       AS CoLine,
                    CASE 
                        WHEN has_completed = 1 THEN N'ครบแล้ว'
                        ELSE status
                    END AS Status,
                    CONCAT(label_number, '/', max_label) AS Label,
                    username      AS Username,
                    scan_date     AS ScanDate,
                    cust_code     AS CustCode
                FROM cte
                WHERE rn = 1
                ORDER BY scan_date;
            ";

            using var connection = _devContext.Database.GetDbConnection();
            if (connection.State != ConnectionState.Open)
                await connection.OpenAsync();

            var result = await connection.QueryAsync<ExportReadDto>(
                sql,
                new { FromDate = fromDate.Date, ToDate = toDate.Date, CustCode = (object?)custCode ?? DBNull.Value }
            );

            return Ok(result);
        }

        [HttpGet("export/record/summary/conum={coNum}/coline={coLine}")]
        public async Task<ActionResult> GetRecordSummary(
            string coNum, string coLine, [FromQuery] string poNum, [FromQuery] DateTime fromDate, [FromQuery] DateTime toDate)
        {
            if (!int.TryParse(coLine, out var coLineInt))
                return BadRequest(new { Message = "Invalid coLine value." });

            var records = await _devContext.Exports
                .Where(e =>
                    e.PoNumber == poNum &&
                    e.OrderNumber == coNum &&
                    e.CoLine == coLineInt &&
                    e.ScanDate.Date >= fromDate.Date &&
                    e.ScanDate.Date <= toDate.Date
                )
                .OrderBy(e => e.LabelNumber)
                .Select(e => new ExportReadDto
                {
                    PoNumber = e.PoNumber,
                    Item = e.Item,
                    Description = e.Description,
                    QtyLabel = e.QtyLabel,
                    OrderNumber = e.OrderNumber,
                    CoLine = e.CoLine,
                    Status = e.Status,
                    LabelNumber = e.LabelNumber,
                    MaxLabel = e.MaxLabel,
                    Username = e.Username,
                    ScanDate = e.ScanDate,
                    CustCode = e.CustCode
                })
                .ToListAsync();

            return Ok(records);
        }

        [HttpGet("summary/ponum={poNum}/conum={coNum}/coline={coLine}")]
        public async Task<ActionResult> GetExportSummary(string poNum, string coNum, string coLine)
        {
            if (!int.TryParse(coLine, out var coLineInt))
                return BadRequest(new { Message = "Invalid coLine value." });

            var summary = await _devContext.Exports
                .Where(e => e.PoNumber == poNum && e.OrderNumber == coNum && e.CoLine == coLineInt)
                .GroupBy(e => new { e.PoNumber, e.OrderNumber, e.CoLine })
                .Select(g => new ExportReadDto
                {
                    PoNumber = g.Key.PoNumber,
                    OrderNumber = g.Key.OrderNumber,
                    CoLine = g.Key.CoLine,
                    SumQtyLabel = g.Sum(x => x.QtyLabel)
                })
                .FirstOrDefaultAsync();

            if (summary == null)
                return NotFound(new { Message = "No export summary found." });

            return Ok(new
            {
                summary.PoNumber,
                summary.OrderNumber,
                summary.CoLine,
                summary.SumQtyLabel
            });
        }
    }
}
