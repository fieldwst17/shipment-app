import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const vehicle = await prisma.vehicle.findUnique({
            where: { id },
            include: { driver: true, shipments: true },
        });

        if (!vehicle) {
            return NextResponse.json({ error: "Vehicle not found." }, { status: 404 });
        }

        return NextResponse.json(vehicle);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function PATCH(request: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const body = await request.json();
        const vehicle = await prisma.vehicle.update({
            where: { id },
            data: {
                ...(body.plateNumber !== undefined && { plateNumber: body.plateNumber }),
                ...(body.type !== undefined && { type: body.type }),
                ...(body.brand !== undefined && { brand: body.brand }),
                ...(body.model !== undefined && { model: body.model }),
                ...(body.capacity !== undefined && { capacity: body.capacity }),
                ...(body.status !== undefined && { status: body.status }),
                ...(body.driverId !== undefined && {
                    driver: body.driverId
                        ? { connect: { id: body.driverId } }
                        : { disconnect: true },
                }),
            },
            include: { driver: true },
        });

        return NextResponse.json(vehicle);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to update not found")) {
            return NextResponse.json({ error: "Vehicle not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function DELETE(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        await prisma.vehicle.delete({ where: { id } });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to delete does not exist")) {
            return NextResponse.json({ error: "Vehicle not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
