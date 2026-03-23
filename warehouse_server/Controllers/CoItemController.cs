using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using warehouse_server.Data;
using warehouse_server.Dtos;

namespace warehouse_server.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CoItemController : Controller
    {
        private readonly AppDbContext _liveappContext;
        private readonly DbDevContext _dbdevContext;

        public CoItemController(AppDbContext liveAppContext, DbDevContext dbDevContext)
        {
            _liveappContext = liveAppContext;
            _dbdevContext = dbDevContext;
        }

        [HttpGet("custNum={coCustNum}/dueDate={dueDate}")]
        public async Task<ActionResult<IEnumerable<CoItemDto>>> GetCoItemWithPo(string coCustNum, DateTime dueDate)
        {
            var result = await (from cim in _liveappContext.CoItems
                                where cim.CoCustNum == coCustNum && cim.DueDate == dueDate
                                join com in _liveappContext.CoMaster
                                    on cim.CoNum equals com.CoNum
                                select new CoItemDto
                                {
                                    CoNum = cim.CoNum,
                                    CoLine = cim.CoLine,
                                    CoRelease = cim.CoRelease,
                                    Item = cim.Item,
                                    Description = cim.Description,
                                    UM = cim.UM,
                                    RefNum = cim.RefNum,
                                    CoCustNum = cim.CoCustNum,
                                    QtyOrdered = cim.QtyOrdered,
                                    DueDate = cim.DueDate ?? DateTime.MinValue,
                                    CustPo = com.CustPo
                                }).ToListAsync();

            if (result == null || result.Count == 0)
            {
                return Ok(new
                {
                    status = "not_found",
                    message = "ไม่พบข้อมูลตามเงื่อนไขที่ค้นหา",
                    data = new List<CoItemDto>()
                });
            }

            return Ok(new
            {
                status = "success",
                message = "พบข้อมูล",
                data = result
            });
        }

        [HttpPost("check/scan-text")]
        public async Task<ActionResult<ScanResultDto>> CheckScanText([FromBody] ScanRequestDto request)
        {
            if (string.IsNullOrWhiteSpace(request.ScanText))
                return BadRequest("กรุณากรอกค่า");

            var parts = request.ScanText.Split('+');
            if (parts.Length < 7)
                return BadRequest("รูปแบบสแกนไม่ถูกต้อง");

            var po = parts[0];
            var item = parts[1];
            var qty = parts[2];
            var order = parts[3];
            var line = parts[4];
            var checkLabel = parts[5];
            var maxLabel = parts[6];

            try
            {
                // เช็คซ้ำใน database (Export table)
                var isDuplicate = await _dbdevContext.Exports
                    .AnyAsync(e =>
                        e.PoNumber == po &&
                        e.OrderNumber == order &&
                        e.CoLine.ToString() == line &&
                        e.LabelNumber == int.Parse(checkLabel));

                // ดึง qtyCount จาก sum ใน export table
                int qtyCountFromDb = await _dbdevContext.Exports
                    .Where(e =>
                        e.PoNumber == po &&
                        e.OrderNumber == order &&
                        e.CoLine.ToString() == line &&
                        e.Item == item)
                    .SumAsync(e => (int?)e.QtyLabel) ?? 0;

                if (isDuplicate)
                {
                    return Ok(new
                    {
                        status = "สแกนซ้ำ",
                        message = $"Label {checkLabel} ถูกสแกนไปแล้ว",
                        qtyCount = qtyCountFromDb,
                        qtyOrdered = 0,
                        CheckLabel = checkLabel,
                        MaxLabel = maxLabel,
                    });
                }

                // กันสแกน label ซ้ำในรอบเดียวกัน (client)
                if (request.ScannedLabels != null && request.ScannedLabels.Contains(checkLabel))
                {
                    return Ok(new
                    {
                        status = "สแกนซ้ำ",
                        message = $"Label {checkLabel} ถูกสแกนไปแล้ว",
                        qtyCount = request.QtyCount,
                        qtyOrdered = 0,
                        CheckLabel = checkLabel,
                        MaxLabel = maxLabel,
                    });
                }

                var coItem = await (from cim in _liveappContext.CoItems
                                    join com in _liveappContext.CoMaster
                                        on cim.CoNum equals com.CoNum
                                    where cim.CoNum == order &&
                                          cim.CoLine.ToString() == line &&
                                          cim.Item == item &&
                                          com.CustPo == po
                                    select new CoItemDto
                                    {
                                        CoNum = cim.CoNum,
                                        CoLine = cim.CoLine,
                                        Item = cim.Item,
                                        QtyOrdered = cim.QtyOrdered,
                                        CustPo = com.CustPo
                                    }).FirstOrDefaultAsync();

                var result = new ScanResultDto
                {
                    PO = po,
                    Item = item,
                    QTY = qty,
                    ORDER = order,
                    LINE = line,
                    CheckedLabel = checkLabel,
                    MaxLabel = maxLabel
                };

                if (coItem != null &&
                    coItem.CoNum == order &&
                    coItem.CoLine.ToString() == line &&
                    coItem.Item == item &&
                    coItem.CustPo == po)
                {
                    int qtyPack = int.TryParse(qty, out var q) ? q : 0;
                    int qtyCount = request.QtyCount + qtyPack;

                    var status = qtyCount >= coItem.QtyOrdered ? "ครบแล้ว" : "ยังไม่ครบ";

                    return Ok(new
                    {
                        CheckLabel = checkLabel,
                        MaxLabel = maxLabel,
                        status,
                        qtyCount,
                        qtyOrdered = coItem.QtyOrdered
                    });
                }
                else
                {
                    return NotFound(result);
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"เกิดข้อผิดพลาด: {ex.Message}");
            }
        }

        [HttpGet("status/ponum={poNum}/conum={coNum}/line={line}")]
        public async Task<ActionResult> GetStatusExport(string poNum, string coNum, string line)
        {
            try
            {
                var exports = await _dbdevContext.Exports
                    .Where(e => e.PoNumber == poNum && e.OrderNumber == coNum && e.CoLine.ToString() == line)
                    .ToListAsync();

                var totalScanned = exports.Sum(e => e.QtyLabel);
                var labelNumbers = exports.Select(e => e.LabelNumber).ToList();
                var maxLabel = exports.FirstOrDefault()?.MaxLabel ?? 0;
                var status = exports.Any() && totalScanned >= maxLabel ? "ครบแล้ว" : "ยังไม่ครบ";

                return Ok(new
                {
                    qtyLabel = totalScanned,
                    labelNumbers,
                    maxLabel,
                    status
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"เกิดข้อผิดพลาด: {ex.Message}");
            }
        }

    }
}
