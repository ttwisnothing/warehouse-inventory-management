namespace warehouse_server.Dtos
{
    public class ExportReadDto
    {
        public string? PoNumber { get; set; }
        public string? Item { get; set; }
        public string? Description { get; set; }
        public int QtyLabel { get; set; }
        public int SumQtyLabel { get; set; }
        public string? OrderNumber { get; set; }
        public int CoLine { get; set; }
        public string? Status { get; set; }
        public string? Label { get; set; }
        public int LabelNumber { get; set; }
        public int MaxLabel { get; set; }
        public string? Username { get; set; }
        public DateTime ScanDate { get; set; }
        public string? CustCode { get; set; }
    }

    public class ExportCreateDto
    {
        public string? PoNumber { get; set; }
        public string? Item { get; set; }
        public string? Description { get; set; }
        public int QtyLabel { get; set; }
        public string? OrderNumber { get; set; }
        public int CoLine { get; set; }
        public string? Status { get; set; }
        public int LabelNumber { get; set; }
        public int MaxLabel { get; set; }
        public string? Username { get; set; }
        public DateTime ScanDate { get; set; }
        public string? CustCode { get; set; }
    }
}
