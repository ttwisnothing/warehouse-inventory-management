namespace warehouse_server.Dtos
{
    public class ScanResultDto
    {
        public string PO { get; set; } = string.Empty;
        public string Item { get; set; } = string.Empty;
        public string QTY { get; set; } = string.Empty;
        public string ORDER { get; set; } = string.Empty;
        public string LINE { get; set; } = string.Empty;
        public string CheckedLabel { get; set; } = string.Empty;
        public string MaxLabel { get; set; } = string.Empty;
    }
}
