import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { subDays, startOfDay, endOfDay } from 'date-fns'

type Period = 'season' | 'month' | 'week'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 })
  }

  const { groupId } = await params
  const searchParams = request.nextUrl.searchParams
  const period = (searchParams.get('period') as Period) || 'season'

  const membership = await prisma.membership.findUnique({
    where: {
      userId_groupId: {
        userId: session.user.id,
        groupId,
      },
    },
    include: { group: true },
  })

  if (!membership) {
    return NextResponse.json({ error: 'Non autorizzato' }, { status: 403 })
  }

  const group = membership.group
  const now = new Date()

  let dateFilter: { gte: Date; lte: Date } = {
    gte: group.seasonStart,
    lte: group.seasonEnd,
  }

  if (period === 'month') {
    const monthStart = startOfDay(subDays(now, 30))
    dateFilter = {
      gte: monthStart > group.seasonStart ? monthStart : group.seasonStart,
      lte: now < group.seasonEnd ? now : group.seasonEnd,
    }
  } else if (period === 'week') {
    const weekStart = startOfDay(subDays(now, 7))
    dateFilter = {
      gte: weekStart > group.seasonStart ? weekStart : group.seasonStart,
      lte: now < group.seasonEnd ? now : group.seasonEnd,
    }
  }

  // Get all entries in the period grouped by user with category breakdown
  const entries = await prisma.entry.findMany({
    where: {
      groupId,
      date: dateFilter,
    },
    include: {
      category: true,
      user: {
        select: { id: true, name: true },
      },
    },
    orderBy: { date: 'desc' },
  })

  // Aggregate by user
  const userStats = new Map<string, {
    id: string
    name: string
    totalPoints: number
    categories: Map<string, { name: string; points: number; count: number; icon?: string; color?: string }>
    entries: typeof entries
  }>()

  for (const entry of entries) {
    if (!userStats.has(entry.userId)) {
      userStats.set(entry.userId, {
        id: entry.user.id,
        name: entry.user.name || 'Utente',
        totalPoints: 0,
        categories: new Map(),
        entries: [],
      })
    }

    const stats = userStats.get(entry.userId)!
    stats.totalPoints += entry.points
    stats.entries.push(entry)

    const catKey = entry.categoryId
    if (!stats.categories.has(catKey)) {
      stats.categories.set(catKey, {
        name: entry.category.name,
        points: entry.category.points,
        count: 0,
        icon: entry.category.icon ?? undefined,
        color: entry.category.color ?? undefined,
      })
    }
    stats.categories.get(catKey)!.count++
  }

  // Convert to array and sort by total points
  const leaderboard = Array.from(userStats.values())
    .map((user) => ({
      id: user.id,
      name: user.name,
      totalPoints: user.totalPoints,
      categories: Array.from(user.categories.values()).map((cat) => ({
        name: cat.name,
        points: cat.points,
        count: cat.count,
        total: cat.points * cat.count,
        icon: cat.icon,
        color: cat.color,
      })),
      entryCount: user.entries.length,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)

  // Add position
  const leaderboardWithPosition = leaderboard.map((user, index) => ({
    ...user,
    position: index + 1,
  }))

  return NextResponse.json({
    leaderboard: leaderboardWithPosition,
    period,
    seasonStart: group.seasonStart,
    seasonEnd: group.seasonEnd,
    groupName: group.name ?? 'Gruppo',
  })
}