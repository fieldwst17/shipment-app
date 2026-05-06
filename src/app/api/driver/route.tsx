import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

export async function GET() {
    try {
        const drivers = await prisma.driver.findMany({
            include: { vehicles: true },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(drivers);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const driver = await prisma.driver.create({
            data: {
                name: body.name,
                license: body.license,
                phone: body.phone,
                email: body.email ?? null,
                status: body.status,
            },
        });

        return NextResponse.json(driver, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Unique constraint")) {
            return NextResponse.json({ error: "License or email already exists." }, { status: 409 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
