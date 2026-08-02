// src/app/api/convert/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { processFilesBatch } from '@/services/batch-processor';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const isPro = user.publicMetadata?.isPro === true;

    const formData = await req.formData();
    const files = formData.getAll('files') as File[];

    if (files.length > 10) {
      return NextResponse.json({ error: 'Maximum 10 files allowed' }, { status: 400 });
    }

    // Rate Limiting Logic for Free Users
    if (!isPro) {
      let usage = await db.userUsage.findUnique({ where: { userId } });
      if (!usage) {
        usage = await db.userUsage.create({ data: { userId, filesProcessed: 0 } });
      }

      const MAX_FREE_FILES = 5;
      if (usage.filesProcessed + files.length > MAX_FREE_FILES) {
        const remaining = MAX_FREE_FILES - usage.filesProcessed;
        return NextResponse.json(
          { error: `Free tier limit exceeded. You can only process ${remaining > 0 ? remaining : 0} more file(s). Upgrade to Pro for unlimited access.` },
          { status: 403 }
        );
      }
    }

    // Process the files and get success/failure data
    const { success, failed } = await processFilesBatch(files);

    // Update usage
    if (!isPro) {
      await db.userUsage.update({
        where: { userId },
        data: { filesProcessed: { increment: files.length } }
      });
    }

    // Return the JSON response for UI preview
    return NextResponse.json({
      transactions: success,
      summary: {
        successCount: success.length,
        failedCount: failed.length,
        failedFiles: failed,
      }
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: 'Unexpected server error' }, { status: 500 });
  }
}
