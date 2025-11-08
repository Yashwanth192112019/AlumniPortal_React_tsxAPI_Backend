using AlumniPortal.Models;
using Microsoft.EntityFrameworkCore;
using System;

public class Context : DbContext
{
    public Context(DbContextOptions<Context> options) : base(options) { }

    // DbSets
    public DbSet<User> Users { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<AlumniProfile> AlumniProfiles { get; set; }
    public DbSet<Education> Educations { get; set; }
    public DbSet<Employment> Employments { get; set; }
    public DbSet<News> News { get; set; }
    public DbSet<Event> Events { get; set; }
    public DbSet<EventRegistration> EventRegistrations { get; set; }
    public DbSet<Connection> Connections { get; set; }
    public DbSet<Message> Messages { get; set; }
    public DbSet<Post> Posts { get; set; }
    public DbSet<Comment> Comments { get; set; }
    public DbSet<Like> Likes { get; set; }


    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // -----------------------
        // USER CONFIGURATION
        // -----------------------
        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("Users");

            entity.HasKey(u => u.Id);

            // Unique Email
            entity.HasIndex(u => u.Email).IsUnique();

            entity.Property(u => u.Email)
                  .IsRequired()
                  .HasMaxLength(254);

            entity.Property(u => u.PasswordHash)
                  .IsRequired();

            entity.Property(u => u.FirstName)
                  .IsRequired()
                  .HasMaxLength(50);

            entity.Property(u => u.LastName)
                  .IsRequired()
                  .HasMaxLength(50);

            entity.Property(u => u.PhoneNumber)
                  .HasMaxLength(20);

            entity.Property(u => u.ProfileImageUrl)
                  .HasMaxLength(255);

            entity.Property(u => u.IsActive)
                  .HasDefaultValue(true);

            entity.Property(u => u.IsDeleted)
                  .HasDefaultValue(false);

            entity.Property(u => u.CreatedAt)
                  .HasDefaultValueSql("CURRENT_TIMESTAMP");

            entity.HasOne(u => u.Role)
                 .WithMany(r => r.Users)
                 .HasForeignKey(u => u.RoleId)
                 .OnDelete(DeleteBehavior.Restrict);

            // One-to-one relationship with AlumniProfile
            entity.HasOne(u => u.Profile)
                  .WithOne(p => p.User)
                  .HasForeignKey<AlumniProfile>(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
            entity.HasData(
        new User
        {
            Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
            Email = "admin@alumniportal.com",
            PasswordHash = "admin123hashed", // just for dev testing; replace with real hash later
            EmailConfirmed = true,
            FirstName = "System",
            LastName = "Admin",
            PhoneNumber = "+91-9000000001",
            Gender = "Male",
            IsActive = true,
            IsDeleted = false,
            RoleId = 1,
            CreatedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc)

        },
        new User
        {
            Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
            Email = "john.doe@alumniportal.com",
            PasswordHash = "alumni123hashed",
            EmailConfirmed = true,
            FirstName = "John",
            LastName = "Doe",
            PhoneNumber = "+91-9000000002",
            Gender = "Male",
            IsActive = true,
            IsDeleted = false,
            RoleId = 2,
            CreatedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc)

        },
        new User
        {
            Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
            Email = "priya.sharma@alumniportal.com",
            PasswordHash = "faculty123hashed",
            EmailConfirmed = true,
            FirstName = "Priya",
            LastName = "Sharma",
            PhoneNumber = "+91-9000000003",
            Gender = "Female",
            IsActive = true,
            IsDeleted = false,
            RoleId = 3,
            CreatedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc)

        }
    );
        });


        // -----------------------
        // ROLE CONFIGURATION
        // -----------------------
        modelBuilder.Entity<Role>(entity =>
        {
            entity.HasKey(r => r.Id);
            entity.HasIndex(r => r.Name).IsUnique();
            entity.Property(r => r.Name)
                  .IsRequired()
                  .HasMaxLength(50);

            // Seed default roles
            entity.HasData(
                new Role { Id = 1, Name = "Admin" },
                new Role { Id = 2, Name = "Faculty" },
                new Role { Id = 3, Name = "Alumni" }
            );
        });



        // -----------------------
        // ALUMNIPROFILE CONFIGURATION
        // -----------------------
        modelBuilder.Entity<AlumniProfile>(entity =>
        {
            entity.ToTable("AlumniProfiles");

            entity.HasKey(p => p.Id);

            entity.Property(p => p.FullName)
                  .IsRequired()
                  .HasMaxLength(100);

            entity.Property(p => p.Department)
                  .IsRequired()
                  .HasMaxLength(100);

            entity.Property(p => p.CollegeName)
                  .HasMaxLength(100)
                  .HasDefaultValue("ABC College of Engineering");

            entity.Property(p => p.Gender)
                  .HasMaxLength(50);

            entity.Property(p => p.Location)
                  .HasMaxLength(100);

            entity.Property(p => p.LinkedInUrl)
                  .HasMaxLength(255);

            entity.Property(p => p.Bio)
                  .HasMaxLength(500);

            entity.Property(p => p.AlumniProfileImage)
                  .HasMaxLength(255);

            entity.Property(p => p.ProfileVisibleToPublic)
                  .HasDefaultValue(true);

            entity.Property(p => p.CreatedAt)
                  .HasDefaultValueSql("CURRENT_TIMESTAMP");

            // One-to-one relation with User
            entity.HasOne(p => p.User)
                  .WithOne(u => u.Profile)
                  .HasForeignKey<AlumniProfile>(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            // ====== Seed Data ======
            entity.HasData(
                new AlumniProfile
                {
                    Id = Guid.Parse("aaaa1111-1111-1111-1111-111111111111"),
                    UserId = Guid.Parse("11111111-1111-1111-1111-111111111111"), // maps to admin
                    FullName = "System Admin",
                    Phone = "9876543210",
                    GraduationYear = 2010,
                    Department = "Information Technology",
                    CollegeName = "ABC College of Engineering",
                    Gender = "Male",
                    Location = "Chennai, India",
                    LinkedInUrl = "https://linkedin.com/in/systemadmin",
                    Bio = "Dedicated administrator ensuring smooth functioning of the Alumni Portal.",
                    AlumniProfileImage = "uploads/admin_profile.jpg",
                    ProfileVisibleToPublic = true,
                    CreatedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc)
                },
                new AlumniProfile
                {
                    Id = Guid.Parse("bbbb2222-2222-2222-2222-222222222222"),
                    UserId = Guid.Parse("22222222-2222-2222-2222-222222222222"), // maps to John Doe
                    FullName = "John Doe",
                    Phone = "9123456789",
                    GraduationYear = 2018,
                    Department = "Computer Science",
                    CollegeName = "ABC College of Engineering",
                    Gender = "Male",
                    Location = "Bangalore, India",
                    LinkedInUrl = "https://linkedin.com/in/johndoe",
                    Bio = "Software Engineer at Infosys, passionate about technology and mentoring juniors.",
                    AlumniProfileImage = "uploads/john_doe.jpg",
                    ProfileVisibleToPublic = true,
                    CreatedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc)
                },
                new AlumniProfile
                {
                    Id = Guid.Parse("cccc3333-3333-3333-3333-333333333333"),
                    UserId = Guid.Parse("33333333-3333-3333-3333-333333333333"), // maps to Priya Sharma
                    FullName = "Priya Sharma",
                    Phone = "9988776655",
                    GraduationYear = 2015,
                    Department = "Electronics and Communication",
                    CollegeName = "ABC College of Engineering",
                    Gender = "Female",
                    Location = "Mumbai, India",
                    LinkedInUrl = "https://linkedin.com/in/priyasharma",
                    Bio = "Assistant Professor and Alumni Mentor. Helping students bridge academic and professional life.",
                    AlumniProfileImage = "uploads/priya_sharma.jpg",
                    ProfileVisibleToPublic = true,
                    CreatedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc)
                }
            );
        });


        // -----------------------
        // EDUCATION CONFIGURATION
        // -----------------------
        modelBuilder.Entity<Education>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Institution)
                  .IsRequired()
                  .HasMaxLength(150);

            entity.Property(e => e.Degree)
                  .IsRequired()
                  .HasMaxLength(100);

            entity.HasOne(e => e.AlumniProfile)
                  .WithMany(p => p.Educations)
                  .HasForeignKey(e => e.AlumniProfileId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // -----------------------
        // EMPLOYMENT CONFIGURATION
        // -----------------------
        modelBuilder.Entity<Employment>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Company)
                  .IsRequired()
                  .HasMaxLength(150);

            entity.Property(e => e.Title)
                  .IsRequired()
                  .HasMaxLength(100);

            entity.Property(e => e.IsCurrent)
                  .HasDefaultValue(false);

            entity.HasOne(e => e.AlumniProfile)
                  .WithMany(p => p.Employments)
                  .HasForeignKey(e => e.AlumniProfileId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // -----------------------
        // NEWS CONFIGURATION
        // -----------------------
        modelBuilder.Entity<News>(entity =>
        {
            entity.HasKey(n => n.Id);

            entity.Property(n => n.Title)
                  .IsRequired()
                  .HasMaxLength(250);

            entity.Property(n => n.Content)
                  .IsRequired()
                  .HasColumnType("text");

            entity.Property(n => n.PublishedAt)
                  .HasDefaultValueSql("CURRENT_TIMESTAMP");

            entity.Property(n => n.ImageUrl)
                    .HasMaxLength(255);

            // Relationship: optional (not required)
            entity.HasOne<User>()
                  .WithMany(u => u.News)
                  .HasForeignKey(n => n.PublishedByUserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // -----------------------
        // EVENT CONFIGURATION
        // -----------------------
        modelBuilder.Entity<Event>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.Title)
                  .IsRequired()
                  .HasMaxLength(200);

            entity.Property(e => e.Description)
                  .IsRequired()
                  .HasMaxLength(1000);

            entity.Property(e => e.IsPublic)
                  .HasDefaultValue(true);

            entity.HasOne(e => e.CreatedByUser)
                .WithMany() // No direct navigation collection in User for now
                .HasForeignKey(e => e.CreatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.ApprovedByUser)
                .WithMany()
                .HasForeignKey(e => e.ApprovedByUserId)
                .OnDelete(DeleteBehavior.Restrict);


            // Example of seed data
            entity.HasData(
                new Event
                {
                    Id = 1,
                    Title = "Annual Alumni Meet",
                    Description = "Join us for our annual gathering to reconnect with batchmates and faculty.",
                    StartsAt = new DateTime(2025, 12, 10, 18, 0, 0),
                    EndsAt = new DateTime(2025, 12, 10, 21, 0, 0),
                    CreatedByUserId = Guid.Parse("22222222-2222-2222-2222-222222222222"), // Placeholder admin
                    IsPublic = true
                }
            );
        });

        // -----------------------
        // EVENTREGISTRATION CONFIGURATION
        // -----------------------
        modelBuilder.Entity<EventRegistration>(entity =>
        {
            entity.HasKey(er => er.Id);

            entity.HasOne(er => er.Event)
                  .WithMany(e => e.Registrations)
                  .HasForeignKey(er => er.EventId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(er => er.User)
                  .WithMany(e => e.Registrations)
                  .HasForeignKey(er => er.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(er => new { er.EventId, er.UserId })
                  .IsUnique(); // Prevent duplicate registrations
            entity.HasData(
                new EventRegistration
                {
                    Id = 1,
                    EventId = 1, // assume an event exists with this ID
                    UserId = Guid.Parse("33333333-3333-3333-3333-333333333333"), // Student
                    RegisteredAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc)
                }
            );
        });

        // -----------------------
        // CONNECTION CONFIGURATION
        // -----------------------
        modelBuilder.Entity<Connection>(entity =>
        {
            entity.HasKey(c => c.Id);

            entity.Property(c => c.Status)
                  .IsRequired()
                  .HasMaxLength(20)
                  .HasDefaultValue("Pending");

            entity.Property(c => c.RequestedAt)
                  .HasDefaultValueSql("CURRENT_TIMESTAMP");

            // Relationships
            entity
                 .HasOne(c => c.Requester)
                 .WithMany(u => u.ConnectionsSent)
                 .HasForeignKey(c => c.RequesterId)
                 .OnDelete(DeleteBehavior.Restrict);

            entity
                .HasOne(c => c.Receiver)
                .WithMany(u => u.ConnectionsReceived)
                .HasForeignKey(c => c.ReceiverId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasData(
                new Connection
                {
                    Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    RequesterId = Guid.Parse("11111111-1111-1111-1111-111111111111"), // sample
                    ReceiverId = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                    Status = "Accepted",
                    RequestedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc),
                    RespondedAt = new DateTime(2025, 01, 02, 0, 0, 0, DateTimeKind.Utc)
                },
                new Connection
                {
                    Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                    RequesterId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    ReceiverId = Guid.Parse("33333333-3333-3333-3333-333333333333"),
                    Status = "Pending",
                    RequestedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc),
                    RespondedAt = new DateTime(2025, 01, 02, 0, 0, 0, DateTimeKind.Utc)
                }
            );
        });


        modelBuilder.Entity<Message>(entity =>
        {
            entity.HasKey(m => m.Id);

            entity.Property(m => m.Content)
                  .IsRequired()
                  .HasMaxLength(1000);

            entity.Property(m => m.SentAt)
                  .HasDefaultValueSql("CURRENT_TIMESTAMP");

            entity.Property(m => m.IsRead)
                  .HasDefaultValue(false);

            
                entity.HasOne(m => m.Sender)
                .WithMany(u => u.MessagesSent)
                .HasForeignKey(m => m.SenderId)
                .OnDelete(DeleteBehavior.Restrict);

            entity
                .HasOne(m => m.Receiver)
                .WithMany(u => u.MessagesReceived)
                .HasForeignKey(m => m.ReceiverId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasData(
                new Message
                {
                    Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    SenderId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    ReceiverId = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                    Content = "Hey, are you attending the alumni event next week?",
                    SentAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc),
                    IsRead = true
                },
                new Message
                {
                    Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                    SenderId = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                    ReceiverId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    Content = "Yes! I already registered yesterday.",
                    SentAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc),
                    IsRead = false
                }
            );

        });
        modelBuilder.Entity<Post>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.Property(p => p.Caption)
                  .IsRequired()
                  .HasMaxLength(500);

            entity.Property(p => p.ImageUrl)
                  .HasMaxLength(255);

            entity.Property(p => p.CreatedAt)
                  .HasDefaultValueSql("CURRENT_TIMESTAMP");

            // Relationships
            entity.HasOne(p => p.User)
                  .WithMany(e => e.Posts) // optional: you can later add ICollection<Post> in User
                  .HasForeignKey(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            // Seed Data (Optional demo posts)
            entity.HasData(
                new Post
                {
                    Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    UserId = Guid.Parse("22222222-2222-2222-2222-222222222222"), // Replace with real seeded UserId
                    Caption = "Thrilled to announce my new role at TCS!",
                    ImageUrl = "images/post1.jpg",
                    CreatedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc)
                },
                new Post
                {
                    Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                    UserId = Guid.Parse("11111111-1111-1111-1111-111111111111"), // Replace with real seeded UserId
                    Caption = "Had an amazing alumni meetup this weekend!",
                    ImageUrl = "images/post2.jpg",
                    CreatedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc)
                }
            );
        });

        modelBuilder.Entity<Comment>(entity =>
        {
            entity.HasKey(c => c.Id);

            entity.Property(c => c.Content)
                  .IsRequired()
                  .HasMaxLength(300);

            entity.Property(c => c.CreatedAt)
                  .HasDefaultValueSql("CURRENT_TIMESTAMP");

            // Relationships
            entity.HasOne(c => c.Post)
                  .WithMany(p => p.Comments)
                  .HasForeignKey(c => c.PostId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(c => c.User)
                  .WithMany(e => e.Comments) // optional: can add ICollection<Comment> in User later
                  .HasForeignKey(c => c.UserId)
                  .OnDelete(DeleteBehavior.Restrict);

            // Seed data
            entity.HasData(
                new Comment
                {
                    Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
                    PostId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    UserId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    Content = "Congratulations! Well deserved 👏",
                    CreatedAt = new DateTime(2025, 01, 01, 0, 0, 0, DateTimeKind.Utc)
                }
            );
        });

        modelBuilder.Entity<Like>(entity =>
        {
            entity.HasKey(l => l.Id);

            entity.HasIndex(l => new { l.PostId, l.UserId }).IsUnique(); // prevent duplicate likes

            // Relationships
            entity.HasOne(l => l.Post)
                  .WithMany(p => p.Likes)
                  .HasForeignKey(l => l.PostId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(l => l.User)
                  .WithMany(e => e.Likes) // optional: can add ICollection<Like> in User later
                  .HasForeignKey(l => l.UserId)
                  .OnDelete(DeleteBehavior.Restrict);

            // Seed data
            entity.HasData(
                new Like
                {
                    Id = Guid.Parse("44444444-4444-4444-4444-444444444444"),
                    PostId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    UserId = Guid.Parse("11111111-1111-1111-1111-111111111111")
                }
            );
        });

    }
}