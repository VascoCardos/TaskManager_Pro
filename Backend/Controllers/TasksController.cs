using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using TaskManager.API.Data;
using TaskManager.API.Models;

namespace TaskManager.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly AppDbContext _context;

    public TasksController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<WorkTask>>> GetTasks()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var userRole = User.FindFirst(ClaimTypes.Role)?.Value?.ToLower();

        if (string.IsNullOrEmpty(userIdClaim)) return Unauthorized();
        var userId = Guid.Parse(userIdClaim);

        if (userRole == "admin" || userRole == "manager")
        {
            return await _context.Tasks
                .Include(t => t.User) 
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();
        }

        return await _context.Tasks
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();
    }

    [HttpPost]
    public async Task<ActionResult<WorkTask>> PostTask(WorkTask task)
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null) return Unauthorized();

        var now = DateTime.UtcNow;

        var newTask = new WorkTask
        {
            Id = Guid.NewGuid(),
            Title = task.Title,
            Description = task.Description,
            Status = WorkTaskStatus.Pending,
            CreatedAt = now,
            UpdatedAt = now, 
            UserId = Guid.Parse(userIdClaim)
        };

        _context.Tasks.Add(newTask);
        await _context.SaveChangesAsync();

        var createdTask = await _context.Tasks
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.Id == newTask.Id);

        return CreatedAtAction(nameof(GetTasks), new { id = newTask.Id }, createdTask);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTask(Guid id, WorkTask task)
    {
        if (id != task.Id) return BadRequest();

        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        var userRole = User.FindFirst(ClaimTypes.Role)?.Value?.ToLower();

        var existingTask = await _context.Tasks.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id);
        if (existingTask == null) return NotFound();

        if (userRole != "admin" && userRole != "manager" && existingTask.UserId != userId)
        {
            return Forbid();
        }

        task.UserId = existingTask.UserId;
        task.CreatedAt = existingTask.CreatedAt;

        _context.Entry(task).State = EntityState.Modified;

        try {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException) {
            if (!_context.Tasks.Any(e => e.Id == id)) return NotFound();
            throw;
        }

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTask(Guid id)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null) return NotFound();

        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        var userRole = User.FindFirst(ClaimTypes.Role)?.Value?.ToLower();

        if (userRole != "admin" && task.UserId != userId)
        {
            return Forbid();
        }

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}