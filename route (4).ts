// POST /api/billing/webhook
// Paystack calls this URL after every payment event.
// Register this URL in your Paystack dashboard: Settings → API Keys & Webhooks.

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  // Verify the request genuinely came from Paystack
  const expectedSignature = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY as string)
    .update(rawBody)
    .digest("hex");

  if (signature !== expectedSignature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);

  if (event.event === "charge.success") {
    const { userId, planId } = event.data.metadata || {};
    if (userId && planId) {
      await prisma.user.update({ where: { id: userId }, data: { planId } });
      await prisma.subscription.upsert({
        where: { userId },
        update: {
          planId,
          status: "active",
          paystackCustomerCode: event.data.customer?.customer_code,
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
        create: {
          userId,
          planId,
          status: "active",
          paystackCustomerCode: event.data.customer?.customer_code,
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
    }
  }

  return NextResponse.json({ received: true });
}
