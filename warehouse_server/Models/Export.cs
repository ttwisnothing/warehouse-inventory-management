using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace warehouse_server.Models
{
    [Table("ST_Check_Export")]
    public class Export
    {
        [Key]
        [Column("id")]
        public int Id { get; set; }

        [Column("po_number")]
        public string? PoNumber { get; set; }

        [Column("item")]
        public string? Item { get; set; }

        [Column("description")]
        public string? Description { get; set; }

        [Column("qty_label")]
        public int QtyLabel { get; set; }

        [Column("order_number")]
        public string? OrderNumber { get; set; }

        [Column("co_line")]
        public int CoLine { get; set; }

        [Column("status")]
        public string? Status { get; set; }

        [Column("label_number")]
        public int LabelNumber { get; set; }

        [Column("max_label")]
        public int MaxLabel { get; set; }

        [Column("username")]
        public string? Username { get; set; }

        [Column("scan_date")]
        public DateTime ScanDate { get; set; } = DateTime.Now;
        [Column("cust_code")]
        public string? CustCode { get; set; }
    }
}
