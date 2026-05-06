import { NextResponse } from "next/server";

import { Prisma } from "@/generated/prisma/client";

const shipmentStatuses = [
    "PENDING",
    "CONFIRMED",
    "IN_TRANSIT",
    "DELIVERED",
    "CANCELLED",
] as const;

const dropStatuses = ["PENDING", "ARRIVED", "COMPLETED", "SKIPPED"] as const;
const costTypes = ["FUEL", "TOLL", "LABOR", "MAINTENANCE", "OTHER"] as const;

type ShipmentStatus = (typeof shipmentStatuses)[number];
type DropStatus = (typeof dropStatuses)[number];
type CostType = (typeof costTypes)[number];

type ShipmentDropInput = {
    sequence: number;
    locationId: string;
    status?: DropStatus;
    arrivedAt?: Date | null;
    completedAt?: Date | null;
    notes?: string | null;
};

type ShipmentCostInput = {
    type: CostType;
    amount: number;
    currency?: string;
    description?: string | null;
};

export type ShipmentPayload = {
    shipmentNumber?: string;
    status?: ShipmentStatus;
    scheduledAt?: Date | null;
    shippedAt?: Date | null;
    deliveredAt?: Date | null;
    notes?: string | null;
    customerId?: string;
    driverId?: string | null;
    vehicleId?: string | null;
    originLocationId?: string;
    destinationLocationId?: string;
    drops?: ShipmentDropInput[];
    costs?: ShipmentCostInput[];
};

export const shipmentInclude = {
    customer: true,
    driver: true,
    vehicle: true,
    originLocation: true,
    destinationLocation: true,
    drops: {
        include: {
            location: true,
        },
        orderBy: {
            sequence: "asc",
        },
    },
    costs: true,
} as const;

class RequestValidationError extends Error {
    status: number;

    constructor(message: string, status = 400) {
        super(message);
        this.name = "RequestValidationError";
        this.status = status;
    }
}

function hasOwn(input: Record<string, unknown>, key: string) {
    return Object.prototype.hasOwnProperty.call(input, key);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseRequiredString(input: Record<string, unknown>, key: string) {
    if (!hasOwn(input, key)) {
        throw new RequestValidationError(`${key} is required.`);
    }

    return parseStringValue(input[key], key);
}

function parseOptionalString(input: Record<string, unknown>, key: string, allowNull = false) {
    if (!hasOwn(input, key)) {
        return undefined;
    }

    if (input[key] === null) {
        if (!allowNull) {
            throw new RequestValidationError(`${key} cannot be null.`);
        }

        return null;
    }

    return parseStringValue(input[key], key);
}

function parseStringValue(value: unknown, key: string) {
    if (typeof value !== "string") {
        throw new RequestValidationError(`${key} must be a string.`);
    }

    const trimmedValue = value.trim();

    if (!trimmedValue) {
        throw new RequestValidationError(`${key} cannot be empty.`);
    }

    return trimmedValue;
}

function parseOptionalEnum<T extends readonly string[]>(
    input: Record<string, unknown>,
    key: string,
    allowedValues: T,
) {
    if (!hasOwn(input, key)) {
        return undefined;
    }

    const value = parseStringValue(input[key], key);

    if (!allowedValues.includes(value)) {
        throw new RequestValidationError(
            `${key} must be one of: ${allowedValues.join(", ")}.`,
        );
    }

    return value as T[number];
}

function parseOptionalDate(input: Record<string, unknown>, key: string) {
    if (!hasOwn(input, key)) {
        return undefined;
    }

    const value = input[key];

    if (value === null) {
        return null;
    }

    if (typeof value !== "string") {
        throw new RequestValidationError(`${key} must be an ISO date string or null.`);
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        throw new RequestValidationError(`${key} must be a valid ISO date string.`);
    }

    return date;
}

function parseOptionalNumber(input: Record<string, unknown>, key: string) {
    if (!hasOwn(input, key)) {
        return undefined;
    }

    const value = input[key];

    if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new RequestValidationError(`${key} must be a valid number.`);
    }

    return value;
}

function parseRequiredNumber(input: Record<string, unknown>, key: string) {
    const value = parseOptionalNumber(input, key);

    if (value === undefined) {
        throw new RequestValidationError(`${key} is required.`);
    }

    return value;
}

function parseOptionalInteger(input: Record<string, unknown>, key: string) {
    const value = parseOptionalNumber(input, key);

    if (value === undefined) {
        return undefined;
    }

    if (!Number.isInteger(value)) {
        throw new RequestValidationError(`${key} must be an integer.`);
    }

    return value;
}

function parseRequiredInteger(input: Record<string, unknown>, key: string) {
    const value = parseOptionalInteger(input, key);

    if (value === undefined) {
        throw new RequestValidationError(`${key} is required.`);
    }

    return value;
}

function parseDrops(value: unknown) {
    if (!Array.isArray(value)) {
        throw new RequestValidationError("drops must be an array.");
    }

    return value.map((drop, index) => {
        if (!isRecord(drop)) {
            throw new RequestValidationError(`drops[${index}] must be an object.`);
        }

        return {
            sequence: parseRequiredInteger(drop, "sequence"),
            locationId: parseRequiredString(drop, "locationId"),
            status: parseOptionalEnum(drop, "status", dropStatuses),
            arrivedAt: parseOptionalDate(drop, "arrivedAt"),
            completedAt: parseOptionalDate(drop, "completedAt"),
            notes: parseOptionalString(drop, "notes", true),
        } satisfies ShipmentDropInput;
    });
}

function parseCosts(value: unknown) {
    if (!Array.isArray(value)) {
        throw new RequestValidationError("costs must be an array.");
    }

    return value.map((cost, index) => {
        if (!isRecord(cost)) {
            throw new RequestValidationError(`costs[${index}] must be an object.`);
        }

        const amount = parseRequiredNumber(cost, "amount");
        const type = parseOptionalEnum(cost, "type", costTypes);

        if (!type) {
            throw new RequestValidationError(`costs[${index}].type is required.`);
        }

        return {
            type,
            amount,
            currency: parseOptionalString(cost, "currency"),
            description: parseOptionalString(cost, "description", true),
        } satisfies ShipmentCostInput;
    });
}

export function parseShipmentPayload(body: unknown, partial = false): ShipmentPayload {
    if (!isRecord(body)) {
        throw new RequestValidationError("Request body must be a JSON object.");
    }

    const payload: ShipmentPayload = {};

    if (partial) {
        const shipmentNumber = parseOptionalString(body, "shipmentNumber");
        if (shipmentNumber !== undefined) payload.shipmentNumber = shipmentNumber;
    } else {
        payload.shipmentNumber = parseRequiredString(body, "shipmentNumber");
    }

    const status = parseOptionalEnum(body, "status", shipmentStatuses);
    if (status !== undefined) payload.status = status;

    const scheduledAt = parseOptionalDate(body, "scheduledAt");
    if (scheduledAt !== undefined) payload.scheduledAt = scheduledAt;

    const shippedAt = parseOptionalDate(body, "shippedAt");
    if (shippedAt !== undefined) payload.shippedAt = shippedAt;

    const deliveredAt = parseOptionalDate(body, "deliveredAt");
    if (deliveredAt !== undefined) payload.deliveredAt = deliveredAt;

    const notes = parseOptionalString(body, "notes", true);
    if (notes !== undefined) payload.notes = notes;

    if (partial) {
        const customerId = parseOptionalString(body, "customerId");
        if (customerId !== undefined) payload.customerId = customerId;
    } else {
        payload.customerId = parseRequiredString(body, "customerId");
    }

    const driverId = parseOptionalString(body, "driverId", true);
    if (driverId !== undefined) payload.driverId = driverId;

    const vehicleId = parseOptionalString(body, "vehicleId", true);
    if (vehicleId !== undefined) payload.vehicleId = vehicleId;

    if (partial) {
        const originLocationId = parseOptionalString(body, "originLocationId");
        if (originLocationId !== undefined) payload.originLocationId = originLocationId;
    } else {
        payload.originLocationId = parseRequiredString(body, "originLocationId");
    }

    if (partial) {
        const destinationLocationId = parseOptionalString(body, "destinationLocationId");
        if (destinationLocationId !== undefined) payload.destinationLocationId = destinationLocationId;
    } else {
        payload.destinationLocationId = parseRequiredString(body, "destinationLocationId");
    }

    if (hasOwn(body, "drops")) {
        payload.drops = parseDrops(body.drops);
    }

    if (hasOwn(body, "costs")) {
        payload.costs = parseCosts(body.costs);
    }

    return payload;
}

export function buildShipmentCreateData(payload: ShipmentPayload): Prisma.ShipmentCreateInput {
    if (
        !payload.shipmentNumber ||
        !payload.customerId ||
        !payload.originLocationId ||
        !payload.destinationLocationId
    ) {
        throw new RequestValidationError("Shipment create payload is incomplete.");
    }

    return {
        shipmentNumber: payload.shipmentNumber,
        status: payload.status,
        scheduledAt: payload.scheduledAt,
        shippedAt: payload.shippedAt,
        deliveredAt: payload.deliveredAt,
        notes: payload.notes,
        customer: {
            connect: {
                id: payload.customerId,
            },
        },
        driver: payload.driverId
            ? {
                  connect: {
                      id: payload.driverId,
                  },
              }
            : undefined,
        vehicle: payload.vehicleId
            ? {
                  connect: {
                      id: payload.vehicleId,
                  },
              }
            : undefined,
        originLocation: {
            connect: {
                id: payload.originLocationId,
            },
        },
        destinationLocation: {
            connect: {
                id: payload.destinationLocationId,
            },
        },
        drops: payload.drops
            ? {
                  create: payload.drops.map((drop) => ({
                      sequence: drop.sequence,
                      status: drop.status,
                      arrivedAt: drop.arrivedAt,
                      completedAt: drop.completedAt,
                      notes: drop.notes,
                      location: {
                          connect: {
                              id: drop.locationId,
                          },
                      },
                  })),
              }
            : undefined,
        costs: payload.costs
            ? {
                  create: payload.costs.map((cost) => ({
                      type: cost.type,
                      amount: cost.amount,
                      currency: cost.currency,
                      description: cost.description,
                  })),
              }
            : undefined,
    };
}

export function buildShipmentUpdateData(payload: ShipmentPayload): Prisma.ShipmentUpdateInput {
    const data: Prisma.ShipmentUpdateInput = {};

    if (payload.shipmentNumber !== undefined) data.shipmentNumber = payload.shipmentNumber;
    if (payload.status !== undefined) data.status = payload.status;
    if (payload.scheduledAt !== undefined) data.scheduledAt = payload.scheduledAt;
    if (payload.shippedAt !== undefined) data.shippedAt = payload.shippedAt;
    if (payload.deliveredAt !== undefined) data.deliveredAt = payload.deliveredAt;
    if (payload.notes !== undefined) data.notes = payload.notes;

    if (payload.customerId !== undefined) {
        data.customer = {
            connect: {
                id: payload.customerId,
            },
        };
    }

    if (payload.driverId !== undefined) {
        data.driver = payload.driverId
            ? {
                  connect: {
                      id: payload.driverId,
                  },
              }
            : {
                  disconnect: true,
              };
    }

    if (payload.vehicleId !== undefined) {
        data.vehicle = payload.vehicleId
            ? {
                  connect: {
                      id: payload.vehicleId,
                  },
              }
            : {
                  disconnect: true,
              };
    }

    if (payload.originLocationId !== undefined) {
        data.originLocation = {
            connect: {
                id: payload.originLocationId,
            },
        };
    }

    if (payload.destinationLocationId !== undefined) {
        data.destinationLocation = {
            connect: {
                id: payload.destinationLocationId,
            },
        };
    }

    if (payload.drops !== undefined) {
        data.drops = {
            deleteMany: {},
            create: payload.drops.map((drop) => ({
                sequence: drop.sequence,
                status: drop.status,
                arrivedAt: drop.arrivedAt,
                completedAt: drop.completedAt,
                notes: drop.notes,
                location: {
                    connect: {
                        id: drop.locationId,
                    },
                },
            })),
        };
    }

    if (payload.costs !== undefined) {
        data.costs = {
            deleteMany: {},
            create: payload.costs.map((cost) => ({
                type: cost.type,
                amount: cost.amount,
                currency: cost.currency,
                description: cost.description,
            })),
        };
    }

    return data;
}

export function toShipmentErrorResponse(error: unknown) {
    if (error instanceof RequestValidationError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof SyntaxError) {
        return NextResponse.json(
            { error: "Request body must be valid JSON." },
            { status: 400 },
        );
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2025") {
            return NextResponse.json({ error: "Shipment not found." }, { status: 404 });
        }

        if (error.code === "P2002") {
            return NextResponse.json(
                { error: "Shipment number already exists." },
                { status: 409 },
            );
        }

        if (error.code === "P2003") {
            return NextResponse.json(
                { error: "One or more related records do not exist." },
                { status: 400 },
            );
        }
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    const missingShipmentTable =
        /relation .* does not exist/i.test(message) ||
        /table .* does not exist/i.test(message);

    return NextResponse.json(
        {
            error: missingShipmentTable
                ? "Shipment tables are not available in the configured database."
                : "Database request failed.",
            details: process.env.NODE_ENV === "development" ? message : undefined,
        },
        { status: missingShipmentTable ? 503 : 500 },
    );
}