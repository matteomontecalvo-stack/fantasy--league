import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  const { id, userId } = await params

  // Check if requester is admin
  const requesterMembership = await prisma.membership.findUnique({
    where: {
      userId_groupId: {
        userId: session.user.id,
        groupId: id,
      },
    },
  })

  if (!requesterMembership || requesterMembership.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 403 })
  }

  // Can't remove yourself
  if (userId === session.user.id) {
    return NextResponse.json({ error: 'Non puoi rimuovere te stesso' }, { status: 400 })
  }

  // Check if target is in group
  const targetMembership = await prisma.membership.findUnique({
    where: {
      userId_groupId: {
        userId,
        groupId: id,
      },
    },
  })

  if (!targetMembership) {
    return NextResponse.json({ error: 'Membro non trovato' }, { status: 404 })
  }

  // Can't remove another admin (optional, but let's allow it for now)

  await prisma.membership.delete({
    where: {
      userId_groupId: {
        userId,
        groupId: id,
      },
    },
  })

  return NextResponse.json({ success: true })
}