import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const customer = await prisma.customer.findUnique({
            where: { id },
            include: { shipments: true },
        });

        if (!customer) {
            return NextResponse.json({ error: "Customer not found." }, { status: 404 });
        }

        return NextResponse.json(customer);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function PATCH(request: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const body = await request.json();
        const customer = await prisma.customer.update({
            where: { id },
            data: {
                ...(body.name !== undefined && { name: body.name }),
                ...(body.email !== undefined && { email: body.email }),
                ...(body.phone !== undefined && { phone: body.phone }),
                ...(body.address !== undefined && { address: body.address }),
            },
        });

        return NextResponse.json(customer);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to update not found")) {
            return NextResponse.json({ error: "Customer not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function DELETE(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        await prisma.customer.delete({ where: { id } });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to delete does not exist")) {
            return NextResponse.json({ error: "Customer not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
