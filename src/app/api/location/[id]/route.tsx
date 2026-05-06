import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const location = await prisma.location.findUnique({
            where: { id },
            include: {
                originShipments: true,
                destinationShipments: true,
                drops: true,
            },
        });

        if (!location) {
            return NextResponse.json({ error: "Location not found." }, { status: 404 });
        }

        return NextResponse.json(location);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function PATCH(request: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const body = await request.json();
        const location = await prisma.location.update({
            where: { id },
            data: {
                ...(body.name !== undefined && { name: body.name }),
                ...(body.address !== undefined && { address: body.address }),
                ...(body.lat !== undefined && { lat: body.lat }),
                ...(body.lng !== undefined && { lng: body.lng }),
            },
        });

        return NextResponse.json(location);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to update not found")) {
            return NextResponse.json({ error: "Location not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function DELETE(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        await prisma.location.delete({ where: { id } });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to delete does not exist")) {
            return NextResponse.json({ error: "Location not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
