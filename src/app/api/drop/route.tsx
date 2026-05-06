import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const shipmentId = searchParams.get("shipmentId");

        const drops = await prisma.drop.findMany({
            where: shipmentId ? { shipmentId } : undefined,
            include: { location: true, shipment: true },
            orderBy: { sequence: "asc" },
        });

        return NextResponse.json(drops);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const drop = await prisma.drop.create({
            data: {
                sequence: body.sequence,
                status: body.status,
                arrivedAt: body.arrivedAt ?? null,
                completedAt: body.completedAt ?? null,
                notes: body.notes ?? null,
                shipment: { connect: { id: body.shipmentId } },
                location: { connect: { id: body.locationId } },
            },
            include: { location: true, shipment: true },
        });

        return NextResponse.json(drop, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Foreign key constraint")) {
            return NextResponse.json({ error: "Shipment or location not found." }, { status: 400 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
