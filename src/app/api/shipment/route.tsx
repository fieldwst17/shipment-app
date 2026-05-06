import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";
import {
    buildShipmentCreateData,
    parseShipmentPayload,
    shipmentInclude,
    toShipmentErrorResponse,
} from "./_shared";

export async function GET() {
    try {
        const shipments = await prisma.shipment.findMany({
            include: shipmentInclude,
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(shipments);
    } catch (error) {
        return toShipmentErrorResponse(error);
    }
}

export async function POST(request: Request) {
    try {
        const payload = parseShipmentPayload(await request.json());
        const shipment = await prisma.shipment.create({
            data: buildShipmentCreateData(payload),
            include: shipmentInclude,
        });

        return NextResponse.json(shipment, { status: 201 });
    } catch (error) {
        return toShipmentErrorResponse(error);
    }
}