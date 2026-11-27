import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params

  const invite = await prisma.groupInvite.findUnique({
    where: { code },
    include: {
      group: {
        select: { id: true, name: true },
      },
    },
  })

  if (!invite || invite.accepted) {
    return NextResponse.json({ error: 'Invito non valido o già utilizzato' }, { status: 404 })
  }

  return NextResponse.json({
    groupId: invite.groupId,
    groupName: invite.group.name,
  })
}