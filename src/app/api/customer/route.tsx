import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

export async function GET() {
    try {
        const customers = await prisma.customer.findMany({
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(customers);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const customer = await prisma.customer.create({
            data: {
                name: body.name,
                email: body.email,
                phone: body.phone ?? null,
                address: body.address ?? null,
            },
        });

        return NextResponse.json(customer, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";

        if (message.includes("Unique constraint")) {
            return NextResponse.json({ error: "Email already exists." }, { status: 409 });
        }

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
