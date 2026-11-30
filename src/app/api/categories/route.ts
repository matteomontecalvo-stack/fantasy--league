import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createCategorySchema = z.object({
  groupId: z.string().cuid(),
  name: z.string().min(2).max(50),
  description: z.string().optional(),
  points: z.number().int().min(-100).max(100),
  icon: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  sortOrder: z.number().int().default(0),
})

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  const searchParams = request.nextUrl.searchParams
  const groupId = searchParams.get('groupId')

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

  const categories = await prisma.category.findMany({
    where: { groupId, isActive: true },
    orderBy: { sortOrder: 'asc' },
  })

  return NextResponse.json(categories)
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const data = createCategorySchema.parse(body)

    const membership = await prisma.membership.findUnique({
      where: {
        userId_groupId: {
          userId: session.user.id,
          groupId: data.groupId,
        },
      },
    })

    if (!membership || membership.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Non autorizzato' }, { status: 403 })
    }

    const category = await prisma.category.create({
      data: {
        groupId: data.groupId,
        name: data.name,
        description: data.description,
        points: data.points,
        icon: data.icon,
        color: data.color,
        sortOrder: data.sortOrder,
      },
    })

    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dati non validi', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Create category error:', error)
    return NextResponse.json({ error: 'Errore durante la creazione' }, { status: 500 })
  }
}