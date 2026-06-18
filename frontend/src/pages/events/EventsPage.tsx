import type { ColumnDef } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartPanel } from '@/widgets/analytics/ChartPanel'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useEventsQuery } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import { chartColors, formatNumber } from '@/shared/lib/format'
import type { EventMetric } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { DataTable } from '@/shared/ui/data-table'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

const eventTypeOptions = ['All', 'Acquisition', 'Activation', 'Engagement', 'Revenue', 'Retention']
const segmentOptions = ['All users', 'New Users', 'Power Users', 'Paying Users']

const eventColumns: ColumnDef<EventMetric, unknown>[] = [
  {
    accessorKey: 'name',
    header: 'Event Name',
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: 'totalCount',
    header: 'Total Count',
    cell: ({ row }) => formatNumber(row.original.totalCount),
  },
  {
    accessorKey: 'uniqueUsers',
    header: 'Unique Users',
    cell: ({ row }) => formatNumber(row.original.uniqueUsers),
  },
  {
    accessorKey: 'averagePerUser',
    header: 'Avg/User',
    cell: ({ row }) => row.original.averagePerUser.toFixed(2),
  },
  {
    accessorKey: 'type',
    header: 'Event Type',
    cell: ({ row }) => <Badge variant="outline">{row.original.type}</Badge>,
  },
  {
    accessorKey: 'trend',
    header: 'Trend',
    cell: ({ row }) => (
      <span className={row.original.trend >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
        {row.original.trend >= 0 ? '+' : ''}
        {row.original.trend.toFixed(1)}%
      </span>
    ),
  },
]

export function EventsPage() {
  const eventsQuery = useEventsQuery()
  const { t } = useI18n()
  const [eventType, setEventType] = useState('All')
  const [segment, setSegment] = useState('All users')

  const filteredEvents = useMemo(() => {
    if (!eventsQuery.data) {
      return []
    }

    return eventsQuery.data.events.filter((event) => eventType === 'All' || event.type === eventType)
  }, [eventType, eventsQuery.data])

  if (eventsQuery.isLoading) {
    return <PageLoader />
  }

  if (eventsQuery.isError || !eventsQuery.data) {
    return (
      <ErrorState
        description="Event analytics could not be loaded."
        onAction={() => eventsQuery.refetch()}
        title="Events unavailable"
      />
    )
  }

  const palette = [chartColors.blue, chartColors.teal, chartColors.amber, chartColors.rose, chartColors.violet]

  return (
    <div>
      <PageHeader
        actions={
          <>
            <select
              className="h-9 rounded-md border bg-card px-3 text-sm"
              onChange={(event) => setEventType(event.target.value)}
              value={eventType}
            >
              {eventTypeOptions.map((option) => (
                <option key={option} value={option}>
                  {t(option)}
                </option>
              ))}
            </select>
            <select className="h-9 rounded-md border bg-card px-3 text-sm" onChange={(event) => setSegment(event.target.value)} value={segment}>
              {segmentOptions.map((option) => (
                <option key={option} value={option}>
                  {t(option)}
                </option>
              ))}
            </select>
          </>
        }
        description={t('Event stream filtered for {segment}.', { segment: t(segment) })}
        title="Events Analytics"
      />

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <ChartPanel title="Event Frequency">
          <div className="h-72">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={eventsQuery.data.frequency}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="events" fill={chartColors.blue} radius={[4, 4, 0, 0]} />
                <Bar dataKey="uniqueUsers" fill={chartColors.teal} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel title="Event Distribution">
          <div className="h-72">
            <ResponsiveContainer height="100%" width="100%">
              <PieChart>
                <Tooltip />
                <Pie data={eventsQuery.data.distribution} dataKey="value" innerRadius={60} nameKey="date" outerRadius={95}>
                  {eventsQuery.data.distribution.map((entry, index) => (
                    <Cell fill={palette[index % palette.length]} key={entry.date} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <ChartPanel title="Top Events">
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart data={eventsQuery.data.topEvents} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="date" type="category" width={130} />
                <Tooltip />
                <Bar dataKey="count" fill={chartColors.green} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <div>
          <DataTable columns={eventColumns} data={filteredEvents} emptyMessage="No events match the selected filters." />
        </div>
      </div>
    </div>
  )
}
