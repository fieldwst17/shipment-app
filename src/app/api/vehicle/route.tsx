import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

export async function GET() {
    try {
        const vehicles = await prisma.vehicle.findMany({
            include: { driver: true },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(vehicles);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const vehicle = await prisma.vehicle.create({
            data: {
                plateNumber: body.plateNumber,
                type: body.type,
                brand: body.brand ?? null,
                model: body.model ?? null,
                capacity: body.capacity ?? null,
                status: body.status,
                ...(body.driverId && {
                    driver: { connect: { id: body.driverId } },
                }),
            },
            include: { driver: true },
        });

        return NextResponse.json(vehicle, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Unique constraint")) {
            return NextResponse.json({ error: "Plate number already exists." }, { status: 409 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
