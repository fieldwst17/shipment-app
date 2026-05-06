import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const driver = await prisma.driver.findUnique({
            where: { id },
            include: { vehicles: true, shipments: true },
        });

        if (!driver) {
            return NextResponse.json({ error: "Driver not found." }, { status: 404 });
        }

        return NextResponse.json(driver);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function PATCH(request: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const body = await request.json();
        const driver = await prisma.driver.update({
            where: { id },
            data: {
                ...(body.name !== undefined && { name: body.name }),
                ...(body.license !== undefined && { license: body.license }),
                ...(body.phone !== undefined && { phone: body.phone }),
                ...(body.email !== undefined && { email: body.email }),
                ...(body.status !== undefined && { status: body.status }),
            },
        });

        return NextResponse.json(driver);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to update not found")) {
            return NextResponse.json({ error: "Driver not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function DELETE(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        await prisma.driver.delete({ where: { id } });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Record to delete does not exist")) {
            return NextResponse.json({ error: "Driver not found." }, { status: 404 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
