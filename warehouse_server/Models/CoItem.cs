using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace warehouse_server.Models
{
    [Table("coitem_mst")]
    public class CoItem
    {
        [Key]
        [Column("co_num")]
        public string? CoNum { get; set; }

        [Column("co_line")]
        public short CoLine { get; set; }

        [Column("co_release")]
        public short CoRelease { get; set; }

        [Column("item")]
        public string? Item { get; set; }

        [Column("description")]
        public string? Description { get; set; }

        [Column("qty_ordered")]
        public decimal QtyOrdered { get; set; }

        [Column("u_m")]
        public string? UM { get; set; }

        [Column("ref_num")]
        public string? RefNum { get; set; }

        [Column("co_cust_num")]
        public string? CoCustNum { get; set; }

        [Column("due_date")]
        public DateTime? DueDate { get; set; }
    }
}
