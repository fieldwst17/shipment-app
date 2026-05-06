import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const cost = await prisma.cost.findUnique({
            where: { id },
            include: { shipment: true },
        });

        if (!cost) {
            return NextResponse.json({ error: "Cost not found." }, { status: 404 });
        }

        return NextResponse.json(cost);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function PATCH(request: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const body = await request.json();
        const cost = await prisma.cost.update({
            where: { id },
            data: {
                ...(body.type !== undefined && { type: body.type }),
                ...(body.amount !== undefined && { amount: body.amount }),
                ...(body.currency !== undefined && { currency: body.currency }),
                ...(body.description !== undefined && { description: body.description }),
            },
            include: { shipment: true },
        });

        return NextResponse.json(cost);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to update not found")) {
            return NextResponse.json({ error: "Cost not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function DELETE(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        await prisma.cost.delete({ where: { id } });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to delete does not exist")) {
            return NextResponse.json({ error: "Cost not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
