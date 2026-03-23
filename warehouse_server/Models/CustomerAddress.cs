using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace warehouse_server.Models
{
    [Table("custaddr_mst")]
    public class CustomerAddress
    {
        [Key]
        [Column("cust_num")]
        public string? CustNum { get; set; }
        [Column("name")]
        public string? CustName { get; set; }
    }
}
