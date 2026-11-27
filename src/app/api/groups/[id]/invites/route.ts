import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateInviteCode } from '@/lib/utils'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  const { id } = await params

  const membership = await prisma.membership.findUnique({
    where: {
      userId_groupId: {
        userId: session.user.id,
        groupId: id,
      },
    },
  })

  if (!membership || membership.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 403 })
  }

  const body = await request.json().catch(() => ({}))
  const email = body.email as string | undefined

  const code = generateInviteCode()

  const invite = await prisma.groupInvite.create({
    data: {
      groupId: id,
      invitedBy: session.user.id,
      email: email || '',
      code,
    },
    include: {
      group: {
        select: { name: true },
      },
    },
  })

  return NextResponse.json({
    ...invite,
    inviteUrl: `${process.env.NEXTAUTH_URL}/groups/${code}`,
  }, { status: 201 })
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  const { id } = await params

  const membership = await prisma.membership.findUnique({
    where: {
      userId_groupId: {
        userId: session.user.id,
        groupId: id,
      },
    },
  })

  if (!membership || membership.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 403 })
  }

  const invites = await prisma.groupInvite.findMany({
    where: { groupId: id },
    include: {
      inviter: {
        select: { id: true, name: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(invites.map((invite) => ({
    ...invite,
    inviteUrl: `${process.env.NEXTAUTH_URL}/groups/${invite.code}`,
  })))
}