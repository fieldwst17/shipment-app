import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";
import {
    buildShipmentUpdateData,
    parseShipmentPayload,
    shipmentInclude,
    toShipmentErrorResponse,
} from "../_shared";

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

export async function GET(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const shipment = await prisma.shipment.findUnique({
            where: { id },
            include: shipmentInclude,
        });

        if (!shipment) {
            return NextResponse.json({ error: "Shipment not found." }, { status: 404 });
        }

        return NextResponse.json(shipment);
    } catch (error) {
        return toShipmentErrorResponse(error);
    }
}

export async function PATCH(request: Request, context: RouteContext) {
    try {
        const { id } = await context.params;
        const payload = parseShipmentPayload(await request.json(), true);
        const shipment = await prisma.shipment.update({
            where: { id },
            data: buildShipmentUpdateData(payload),
            include: shipmentInclude,
        });

        return NextResponse.json(shipment);
    } catch (error) {
        return toShipmentErrorResponse(error);
    }
}

export async function DELETE(_: Request, context: RouteContext) {
    try {
        const { id } = await context.params;

        await prisma.$transaction([
            prisma.drop.deleteMany({ where: { shipmentId: id } }),
            prisma.cost.deleteMany({ where: { shipmentId: id } }),
            prisma.shipment.delete({ where: { id } }),
        ]);

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        return toShipmentErrorResponse(error);
    }
}
