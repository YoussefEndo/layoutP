// ──────────────────────────────────────────────────────────
// GET /api/export/locations
// Exports distinct locations as a .xlsx Excel file
// ──────────────────────────────────────────────────────────

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { requirePermission } from "@/lib/rbac";
import { generateXLSX } from "@/lib/xlsx";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request) {
  try {
    const user = await getCurrentUser(request);
    const authError = requirePermission(user, "export.data");
    if (authError) return authError;

    // Get distinct locations, sorted alphabetically
    const locations = await prisma.layout.groupBy({
      by: ["location"],
      orderBy: { location: "asc" },
    });

    // Map to export rows — just location names
    const rows = locations.map((l, i) => ({
      "#": i + 1,
      Location: l.location,
    }));

    const buffer = generateXLSX(rows, { sheetName: "Locations" });
    const filename = `locations-export-${new Date().toISOString().slice(0, 10)}.xlsx`;

    // Wrap the Buffer in a Blob to ensure reliable binary transport
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    return new Response(blob, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Locations export failed:", error);
    return Response.json(
      { error: "Locations export failed" },
      { status: 500 }
    );
  }
}
