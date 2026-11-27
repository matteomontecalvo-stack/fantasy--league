import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { isDateInSeason } from '@/lib/utils'

const updateEntrySchema = z.object({
  categoryId: z.string().cuid().optional(),
  date: z.string().datetime().optional(),
  note: z.string().max(500).optional(),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  const { id } = await params

  const entry = await prisma.entry.findUnique({
    where: { id },
    include: {
      group: true,
      category: true,
    },
  })

  if (!entry) {
    return NextResponse.json({ error: 'Entry non trovata' }, { status: 404 })
  }

  if (entry.userId !== session.user.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const data = updateEntrySchema.parse(body)

    let points = entry.points
    let category = entry.category

    if (data.categoryId && data.categoryId !== entry.categoryId) {
      const newCategory = await prisma.category.findUnique({
        where: { id: data.categoryId },
      })
      if (!newCategory || newCategory.groupId !== entry.groupId || !newCategory.isActive) {
        return NextResponse.json({ error: 'Categoria non valida' }, { status: 400 })
      }
      category = newCategory
      points = category.points
    }

    if (data.date) {
      const entryDate = new Date(data.date)
      if (!isDateInSeason(entryDate, entry.group.seasonStart, entry.group.seasonEnd)) {
        return NextResponse.json({ error: 'La data deve essere all\'interno della stagione' }, { status: 400 })
      }
    }

    const updated = await prisma.entry.update({
      where: { id },
      data: {
        categoryId: data.categoryId,
        date: data.date ? new Date(data.date) : undefined,
        note: data.note,
        points,
      },
      include: {
        category: true,
        user: {
          select: { id: true, name: true },
        },
      },
    })

    return NextResponse.json(updated)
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

  const entry = await prisma.entry.findUnique({
    where: { id },
  })

  if (!entry) {
    return NextResponse.json({ error: 'Entry non trovata' }, { status: 404 })
  }

  if (entry.userId !== session.user.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 403 })
  }

  await prisma.entry.delete({ where: { id } })

  return NextResponse.json({ success: true })
}