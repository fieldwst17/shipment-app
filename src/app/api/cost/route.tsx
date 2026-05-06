import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const shipmentId = searchParams.get("shipmentId");

        const costs = await prisma.cost.findMany({
            where: shipmentId ? { shipmentId } : undefined,
            include: { shipment: true },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(costs);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const cost = await prisma.cost.create({
            data: {
                type: body.type,
                amount: body.amount,
                currency: body.currency ?? "THB",
                description: body.description ?? null,
                shipment: { connect: { id: body.shipmentId } },
            },
            include: { shipment: true },
        });

        return NextResponse.json(cost, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Foreign key constraint")) {
            return NextResponse.json({ error: "Shipment not found." }, { status: 400 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
