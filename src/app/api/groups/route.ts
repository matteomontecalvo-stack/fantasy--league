import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { getSeasonDates } from '@/lib/utils'

const createGroupSchema = z.object({
  name: z.string().min(2).max(100),
})

const defaultCategories = [
  { name: 'Drink bevuto', description: 'Un drink alcolico bevuto', points: 3, icon: '🍺', color: '#F59E0B', sortOrder: 0 },
  { name: 'Azione folle', description: 'Qualcosa di completamente pazzo', points: 5, icon: '🤪', color: '#EF4444', sortOrder: 1 },
  { name: 'Figura di merda', description: 'Momento imbarazzante pubblico', points: 4, icon: '🤦', color: '#F97316', sortOrder: 2 },
  { name: 'Rimorchio riuscito', description: 'Approccio andato a buon fine', points: 6, icon: '💘', color: '#EC4899', sortOrder: 3 },
  { name: 'Risveglio difficile', description: 'Sveglia traumatica post-serata', points: 2, icon: '😵', color: '#8B5CF6', sortOrder: 4 },
  { name: 'Spesa folle', description: 'Acquisto impulsivo assurdo', points: 4, icon: '💸', color: '#10B981', sortOrder: 5 },
  { name: 'Altro', description: 'Categoria personalizzata', points: 1, icon: '✨', color: '#6B7280', sortOrder: 6 },
]

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  const memberships = await prisma.membership.findMany({
    where: { userId: session.user.id },
    include: {
      group: {
        include: {
          _count: {
            select: { memberships: true, categories: true },
          },
        },
      },
    },
    orderBy: { joinedAt: 'desc' },
  })

  return NextResponse.json(memberships.map((m) => ({
    ...m.group,
    role: m.role,
    memberCount: m.group._count.memberships,
    categoryCount: m.group._count.categories,
  })))
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { name } = createGroupSchema.parse(body)

    const { start, end } = getSeasonDates()

    const group = await prisma.group.create({
      data: {
        name,
        seasonStart: start,
        seasonEnd: end,
        memberships: {
          create: {
            userId: session.user.id,
            role: 'ADMIN',
          },
        },
        categories: {
          create: defaultCategories,
        },
      },
      include: {
        categories: true,
        memberships: true,
      },
    })

    return NextResponse.json(group, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dati non validi', details: error.issues },
        { status: 400 }
      )
    }
    console.error('Create group error:', error)
    return NextResponse.json({ error: 'Errore durante la creazione del gruppo' }, { status: 500 })
  }
}