namespace warehouse_server.Dtos
{
    public class CoItemDto
    {
        public string? CustName { get; set; }
        public string? CoNum { get; set; }
        public short CoLine { get; set; }
        public short CoRelease { get; set; }
        public string? Item { get; set; }
        public string? Description { get; set; }
        public string? UM { get; set; }
        public string? RefNum { get; set; }
        public string? CoCustNum { get; set; }
        public decimal QtyOrdered { get; set; }
        public DateTime DueDate { get; set; }
        public string? CustPo { get; set; }
    }
}
