import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  const { code } = await params

  const invite = await prisma.groupInvite.findUnique({
    where: { code },
    include: { group: true },
  })

  if (!invite || invite.accepted) {
    return NextResponse.json({ error: 'Invito non valido o già utilizzato' }, { status: 404 })
  }

  // Check if user is already a member
  const existingMembership = await prisma.membership.findUnique({
    where: {
      userId_groupId: {
        userId: session.user.id,
        groupId: invite.groupId,
      },
    },
  })

  if (existingMembership) {
    // Mark invite as accepted anyway
    await prisma.groupInvite.update({
      where: { code },
      data: { accepted: true },
    })
    return NextResponse.json({ success: true, alreadyMember: true })
  }

  // Add user to group
  await prisma.$transaction([
    prisma.membership.create({
      data: {
        userId: session.user.id,
        groupId: invite.groupId,
        role: 'MEMBER',
      },
    }),
    prisma.groupInvite.update({
      where: { code },
      data: { accepted: true },
    }),
  ])

  return NextResponse.json({ success: true })
}