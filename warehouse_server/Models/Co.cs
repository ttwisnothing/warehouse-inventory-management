using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace warehouse_server.Models
{
    [Table("co_mst")]
    public class Co
    {
        [Key]
        [Column("co_num")]
        public string? CoNum { get; set; }
        [Column("cust_num")]
        public string? CustNum { get; set; }

        [Column("cust_po")]
        public string? CustPo { get; set; }
    }
}
