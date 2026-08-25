import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { name, email, password, businessName, phone } = await req.json();

  if (!name || !email || !password) {
    return NextResponse.json({ error: "name, email, and password are required" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      businessName,
      phone,
      budgetAllocation: {
        create: { totalBudgetNaira: 0, metaPercent: 25, googlePercent: 25, tiktokPercent: 25, twitterPercent: 25 },
      },
      notifPrefs: { create: {} },
    },
  });

  return NextResponse.json({ id: user.id, email: user.email });
}
