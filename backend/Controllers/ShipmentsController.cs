using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CargoTrack.Api.Data;
using CargoTrack.Api.DTOs;
using CargoTrack.Api.Models;

namespace CargoTrack.Api.Controllers;

/// <summary>
/// REST API controller for shipment CRUD operations.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class ShipmentsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ShipmentsController(AppDbContext db)
    {
        _db = db;
    }

    // ──────────────────────────────────────────────
    //  GET /api/shipments
    //  Returns all shipments, with optional search & filter.
    // ──────────────────────────────────────────────
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Shipment>>> GetAll(
        [FromQuery] string? search,
        [FromQuery] string? status)
    {
        IQueryable<Shipment> query = _db.Shipments;

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(s =>
                s.ContainerId.ToLower().Contains(term) ||
                s.CustomerName.ToLower().Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(status))
        {
            query = query.Where(s => s.Status == status);
        }

        var shipments = await query
            .OrderByDescending(s => s.BookingDate)
            .ToListAsync();

        return Ok(shipments);
    }

    // ──────────────────────────────────────────────
    //  GET /api/shipments/summary
    //  Returns dashboard statistics.
    // ──────────────────────────────────────────────
    [HttpGet("summary")]
    public async Task<ActionResult<DashboardSummaryDto>> GetSummary()
    {
        var shipments = await _db.Shipments.ToListAsync();

        return Ok(new DashboardSummaryDto
        {
            Total     = shipments.Count,
            InTransit = shipments.Count(s => s.Status == "In Transit"),
            Delivered = shipments.Count(s => s.Status == "Delivered"),
            Delayed   = shipments.Count(s => s.Status == "Delayed"),
            Booked    = shipments.Count(s => s.Status == "Booked")
        });
    }

    // ──────────────────────────────────────────────
    //  GET /api/shipments/recent
    //  Returns the 5 most recent shipments by booking date.
    // ──────────────────────────────────────────────
    [HttpGet("recent")]
    public async Task<ActionResult<IEnumerable<Shipment>>> GetRecent()
    {
        var recent = await _db.Shipments
            .OrderByDescending(s => s.BookingDate)
            .Take(5)
            .ToListAsync();

        return Ok(recent);
    }

    // ──────────────────────────────────────────────
    //  GET /api/shipments/{id}
    //  Returns a single shipment by Container ID.
    // ──────────────────────────────────────────────
    [HttpGet("{id}")]
    public async Task<ActionResult<Shipment>> GetById(string id)
    {
        var shipment = await _db.Shipments.FindAsync(id);

        if (shipment is null)
            return NotFound(new { message = $"Shipment '{id}' not found." });

        return Ok(shipment);
    }

    // ──────────────────────────────────────────────
    //  POST /api/shipments
    //  Creates a new shipment.
    // ──────────────────────────────────────────────
    [HttpPost]
    public async Task<ActionResult<Shipment>> Create([FromBody] CreateShipmentDto dto)
    {
        // Check for duplicate container ID
        if (await _db.Shipments.AnyAsync(s => s.ContainerId == dto.ContainerId))
        {
            return Conflict(new { message = $"Container ID '{dto.ContainerId}' already exists." });
        }

        // Validate date range
        if (string.Compare(dto.ExpectedArrival, dto.BookingDate, StringComparison.Ordinal) < 0)
        {
            return BadRequest(new { message = "Expected arrival date must not be earlier than booking date." });
        }

        var shipment = new Shipment
        {
            ContainerId     = dto.ContainerId,
            CustomerName    = dto.CustomerName,
            Origin          = dto.Origin,
            Destination     = dto.Destination,
            BookingDate     = dto.BookingDate,
            ExpectedArrival = dto.ExpectedArrival,
            Status          = dto.Status
        };

        _db.Shipments.Add(shipment);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = shipment.ContainerId }, shipment);
    }

    // ──────────────────────────────────────────────
    //  PUT /api/shipments/{id}
    //  Updates an existing shipment's details.
    // ──────────────────────────────────────────────
    [HttpPut("{id}")]
    public async Task<ActionResult<Shipment>> Update(string id, [FromBody] UpdateShipmentDto dto)
    {
        var shipment = await _db.Shipments.FindAsync(id);
        if (shipment is null)
            return NotFound(new { message = $"Shipment '{id}' not found." });

        if (string.Compare(dto.ExpectedArrival, dto.BookingDate, StringComparison.Ordinal) < 0)
        {
            return BadRequest(new { message = "Expected arrival date must not be earlier than booking date." });
        }

        shipment.CustomerName    = dto.CustomerName;
        shipment.Origin          = dto.Origin;
        shipment.Destination     = dto.Destination;
        shipment.BookingDate     = dto.BookingDate;
        shipment.ExpectedArrival = dto.ExpectedArrival;
        shipment.Status          = dto.Status;

        await _db.SaveChangesAsync();

        return Ok(shipment);
    }

    // ──────────────────────────────────────────────
    //  PATCH /api/shipments/{id}/status
    //  Quickly updates a shipment's status.
    // ──────────────────────────────────────────────
    [HttpPatch("{id}/status")]
    public async Task<ActionResult<Shipment>> UpdateStatus(string id, [FromBody] UpdateShipmentStatusDto dto)
    {
        var shipment = await _db.Shipments.FindAsync(id);
        if (shipment is null)
            return NotFound(new { message = $"Shipment '{id}' not found." });

        shipment.Status = dto.Status;
        await _db.SaveChangesAsync();

        return Ok(shipment);
    }

    // ──────────────────────────────────────────────
    //  DELETE /api/shipments/{id}
    //  Deletes a shipment by Container ID.
    // ──────────────────────────────────────────────
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var shipment = await _db.Shipments.FindAsync(id);

        if (shipment is null)
            return NotFound(new { message = $"Shipment '{id}' not found." });

        _db.Shipments.Remove(shipment);
        await _db.SaveChangesAsync();

        return NoContent();
    }
}
