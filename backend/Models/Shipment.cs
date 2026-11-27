using System.ComponentModel.DataAnnotations;

namespace CargoTrack.Api.Models;

/// <summary>
/// Represents a shipping container shipment.
/// </summary>
public class Shipment
{
    /// <summary>Unique container identifier, e.g. MSCU1234567.</summary>
    [Key]
    [Required]
    [RegularExpression(@"^[A-Z]{4}\d{7}$", ErrorMessage = "Container ID must be 4 uppercase letters followed by 7 digits.")]
    public string ContainerId { get; set; } = string.Empty;

    [Required]
    [MinLength(2)]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    public string Origin { get; set; } = string.Empty;

    [Required]
    public string Destination { get; set; } = string.Empty;

    /// <summary>ISO date string (yyyy-MM-dd).</summary>
    [Required]
    public string BookingDate { get; set; } = string.Empty;

    /// <summary>ISO date string (yyyy-MM-dd). Must not be before BookingDate.</summary>
    [Required]
    public string ExpectedArrival { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^(Booked|In Transit|Delivered|Delayed)$",
        ErrorMessage = "Status must be one of: Booked, In Transit, Delivered, Delayed.")]
    public string Status { get; set; } = string.Empty;
}
