// POST /api/billing/initialize
// Starts a real Paystack transaction for a DOZZAA subscription plan.
// Requires PAYSTACK_SECRET_KEY in your environment.

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PLAN_PRICES_NAIRA: Record<string, number> = {
  starter: 9900,
  growth: 19900,
  scale: 49900,
};

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { planId } = await req.json();
  const amountNaira = PLAN_PRICES_NAIRA[planId];
  if (!amountNaira) {
    return NextResponse.json({ error: "Invalid planId" }, { status: 400 });
  }

  // Paystack expects amount in kobo (₦1 = 100 kobo)
  const amountKobo = amountNaira * 100;

  const psRes = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: session.user.email,
      amount: amountKobo,
      currency: "NGN",
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing/callback`,
      metadata: { userId: session.user.id, planId },
    }),
  });

  const psData = await psRes.json();
  if (!psRes.ok || !psData.status) {
    return NextResponse.json({ error: "Paystack init failed", detail: psData }, { status: 502 });
  }

  return NextResponse.json({
    authorizationUrl: psData.data.authorization_url,
    reference: psData.data.reference,
  });
}
