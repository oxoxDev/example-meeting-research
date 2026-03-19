import { NextResponse } from "next/server";
import { seedPapers, clearAll, getPapers } from "@/lib/seed";

export async function POST() {
  try {
    const result = await seedPapers();
    return NextResponse.json({
      success: true,
      data: result,
      totalPapers: getPapers().length,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const result = await clearAll();
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
