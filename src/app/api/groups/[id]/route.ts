import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateGroupSchema = z.object({
  name: z.string().min(2).max(100).optional(),
})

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
    include: {
      group: {
        include: {
          categories: {
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
          },
          memberships: {
            include: {
              user: {
                select: { id: true, name: true, email: true },
              },
            },
          },
          invites: {
            include: {
              inviter: {
                select: { id: true, name: true },
              },
            },
          },
        },
      },
    },
  })

  if (!membership) {
    return NextResponse.json({ error: 'Gruppo non trovato' }, { status: 404 })
  }

  return NextResponse.json({
    ...membership.group,
    role: membership.role,
  })
}

export async function PATCH(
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

  try {
    const body = await request.json()
    const { name } = updateGroupSchema.parse(body)

    const group = await prisma.group.update({
      where: { id },
      data: { name },
    })

    return NextResponse.json(group)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dati non validi', details: error.issues },
        { status: 400 }
      )
    }
    return NextResponse.json({ error: 'Errore durante l\'aggiornamento' }, { status: 500 })
  }
}

export async function DELETE(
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

  await prisma.group.delete({ where: { id } })

  return NextResponse.json({ success: true })
}