import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const drop = await prisma.drop.findUnique({
            where: { id },
            include: { location: true, shipment: true },
        });

        if (!drop) {
            return NextResponse.json({ error: "Drop not found." }, { status: 404 });
        }

        return NextResponse.json(drop);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function PATCH(request: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const body = await request.json();
        const drop = await prisma.drop.update({
            where: { id },
            data: {
                ...(body.sequence !== undefined && { sequence: body.sequence }),
                ...(body.status !== undefined && { status: body.status }),
                ...(body.arrivedAt !== undefined && { arrivedAt: body.arrivedAt }),
                ...(body.completedAt !== undefined && { completedAt: body.completedAt }),
                ...(body.notes !== undefined && { notes: body.notes }),
                ...(body.locationId !== undefined && {
                    location: { connect: { id: body.locationId } },
                }),
            },
            include: { location: true, shipment: true },
        });

        return NextResponse.json(drop);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to update not found")) {
            return NextResponse.json({ error: "Drop not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function DELETE(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        await prisma.drop.delete({ where: { id } });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to delete does not exist")) {
            return NextResponse.json({ error: "Drop not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
