import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

export async function GET() {
    try {
        const locations = await prisma.location.findMany({
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(locations);
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const location = await prisma.location.create({
            data: {
                name: body.name,
                address: body.address,
                lat: body.lat ?? null,
                lng: body.lng ?? null,
            },
        });

        return NextResponse.json(location, { status: 201 });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
