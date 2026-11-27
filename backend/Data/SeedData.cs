using CargoTrack.Api.Models;

namespace CargoTrack.Api.Data;

/// <summary>
/// Provides realistic sample shipment data for database seeding.
/// </summary>
public static class SeedData
{
    public static Shipment[] GetSampleShipments() =>
    [
        new()
        {
            ContainerId = "MSCU1234567",
            CustomerName = "Global Traders",
            Origin = "Mumbai",
            Destination = "Singapore",
            BookingDate = "2026-11-20",
            ExpectedArrival = "2026-12-05",
            Status = "In Transit"
        },
        new()
        {
            ContainerId = "HLCU7654321",
            CustomerName = "Pacific Imports",
            Origin = "Shanghai",
            Destination = "Los Angeles",
            BookingDate = "2026-11-15",
            ExpectedArrival = "2026-12-10",
            Status = "In Transit"
        },
        new()
        {
            ContainerId = "EISU9988776",
            CustomerName = "Atlas Logistics",
            Origin = "Rotterdam",
            Destination = "New York",
            BookingDate = "2026-10-28",
            ExpectedArrival = "2026-11-18",
            Status = "Delivered"
        },
        new()
        {
            ContainerId = "CMAU5566778",
            CustomerName = "Oceanic Freight Co.",
            Origin = "Dubai",
            Destination = "Hamburg",
            BookingDate = "2026-11-10",
            ExpectedArrival = "2026-12-01",
            Status = "Delayed"
        },
        new()
        {
            ContainerId = "TRHU3344556",
            CustomerName = "Nordic Shipping",
            Origin = "Busan",
            Destination = "Felixstowe",
            BookingDate = "2026-11-25",
            ExpectedArrival = "2026-12-20",
            Status = "Booked"
        },
        new()
        {
            ContainerId = "MSKU2233445",
            CustomerName = "Sahara Exports",
            Origin = "Cape Town",
            Destination = "Barcelona",
            BookingDate = "2026-10-15",
            ExpectedArrival = "2026-11-10",
            Status = "Delivered"
        },
        new()
        {
            ContainerId = "OOLU8877665",
            CustomerName = "Summit Trading",
            Origin = "Tokyo",
            Destination = "Vancouver",
            BookingDate = "2026-11-18",
            ExpectedArrival = "2026-12-08",
            Status = "In Transit"
        },
        new()
        {
            ContainerId = "YMLU4455667",
            CustomerName = "Meridian Cargo",
            Origin = "Santos",
            Destination = "Antwerp",
            BookingDate = "2026-11-22",
            ExpectedArrival = "2026-12-15",
            Status = "Booked"
        }
    ];
}
