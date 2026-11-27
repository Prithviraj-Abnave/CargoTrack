using System.ComponentModel.DataAnnotations;

namespace CargoTrack.Api.DTOs;

/// <summary>
/// Data transfer object for creating a new shipment.
/// Mirrors the Angular form fields.
/// </summary>
public class CreateShipmentDto
{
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

    [Required]
    public string BookingDate { get; set; } = string.Empty;

    [Required]
    public string ExpectedArrival { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^(Booked|In Transit|Delivered|Delayed)$",
        ErrorMessage = "Status must be one of: Booked, In Transit, Delivered, Delayed.")]
    public string Status { get; set; } = string.Empty;
}

/// <summary>
/// Data transfer object for updating an existing shipment's details.
/// </summary>
public class UpdateShipmentDto
{
    [Required]
    [MinLength(2)]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    public string Origin { get; set; } = string.Empty;

    [Required]
    public string Destination { get; set; } = string.Empty;

    [Required]
    public string BookingDate { get; set; } = string.Empty;

    [Required]
    public string ExpectedArrival { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^(Booked|In Transit|Delivered|Delayed)$",
        ErrorMessage = "Status must be one of: Booked, In Transit, Delivered, Delayed.")]
    public string Status { get; set; } = string.Empty;
}

/// <summary>
/// Data transfer object for quick status updates.
/// </summary>
public class UpdateShipmentStatusDto
{
    [Required]
    [RegularExpression(@"^(Booked|In Transit|Delivered|Delayed)$",
        ErrorMessage = "Status must be one of: Booked, In Transit, Delivered, Delayed.")]
    public string Status { get; set; } = string.Empty;
}

/// <summary>
/// Dashboard statistics returned by the summary endpoint.
/// </summary>
public class DashboardSummaryDto
{
    public int Total { get; set; }
    public int InTransit { get; set; }
    public int Delivered { get; set; }
    public int Delayed { get; set; }
    public int Booked { get; set; }
}
