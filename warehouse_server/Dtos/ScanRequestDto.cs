namespace warehouse_server.Dtos
{
    public class ScanRequestDto
    {
        public string ScanText { get; set; } = string.Empty;

        public int QtyCount { get; set; }

        public List<string> ScannedLabels { get; set; } = new();

        public string CustCode { get; set; } = string.Empty;
    }
}
