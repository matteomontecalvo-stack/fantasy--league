import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { isDateInSeason } from '@/lib/utils'

const createEntrySchema = z.object({
  groupId: z.string().cuid(),
  categoryId: z.string().cuid(),
  date: z.string().datetime(),
  note: z.string().max(500).optional(),
  photoUrl: z.string().url().optional().or(z.literal('')),
})

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  const searchParams = request.nextUrl.searchParams
  const groupId = searchParams.get('groupId')
  const userId = searchParams.get('userId') || session.user.id

  if (!groupId) {
    return NextResponse.json({ error: 'groupId richiesto' }, { status: 400 })
  }

  const membership = await prisma.membership.findUnique({
    where: {
      userId_groupId: {
        userId: session.user.id,
        groupId,
      },
    },
  })

  if (!membership) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 403 })
  }

  const entries = await prisma.entry.findMany({
    where: {
      groupId,
      userId,
    },
    include: {
      category: true,
      user: {
        select: { id: true, name: true },
      },
    },
    orderBy: { date: 'desc' },
  })

  return NextResponse.json(entries)
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const data = createEntrySchema.parse(body)

    const membership = await prisma.membership.findUnique({
      where: {
        userId_groupId: {
          userId: session.user.id,
          groupId: data.groupId,
        },
      },
      include: { group: true },
    })

    if (!membership) {
      return NextResponse.json({ error: 'Non sei membro di questo gruppo' }, { status: 403 })
    }

    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    })

    if (!category || category.groupId !== data.groupId) {
      return NextResponse.json({ error: 'Categoria non valida' }, { status: 400 })
    }

    if (!category.isActive) {
      return NextResponse.json({ error: 'Categoria non attiva' }, { status: 400 })
    }

    const entryDate = new Date(data.date)
    if (!isDateInSeason(entryDate, membership.group.seasonStart, membership.group.seasonEnd)) {
      return NextResponse.json({ error: 'La data deve essere all\'interno della stagione' }, { status: 400 })
    }

    const entry = await prisma.entry.create({
      data: {
        userId: session.user.id,
        groupId: data.groupId,
        categoryId: data.categoryId,
        date: entryDate,
        note: data.note,
        photoUrl: data.photoUrl || null,
        points: category.points, // Snapshot dei punti al momento
      },
      include: {
        category: true,
        user: {
          select: { id: true, name: true },
        },
      },
    })

    return NextResponse.json(entry, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dati non validi', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Create entry error:', error)
    return NextResponse.json({ error: 'Errore durante la creazione' }, { status: 500 })
  }
}