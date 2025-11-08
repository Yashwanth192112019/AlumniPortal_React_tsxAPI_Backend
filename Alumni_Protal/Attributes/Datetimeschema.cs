using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;

public class DateTimeSchemaFilter : ISchemaFilter
{
    public void Apply(OpenApiSchema schema, SchemaFilterContext context)
    {
        if (context.Type == typeof(DateTime) || context.Type == typeof(DateTime?))
        {
            schema.Format = "date-time";
            schema.Example = OpenApiAnyFactory.CreateFromJson($"\"{DateTime.UtcNow:yyyy-MM-ddTHH:mm:ssZ}\"");
        }
    }
}
