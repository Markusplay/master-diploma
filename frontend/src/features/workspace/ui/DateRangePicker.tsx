import { format, parseISO } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { DateRange as DayPickerDateRange } from 'react-day-picker'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { DateRange } from '@/shared/types/product-analytics'

interface DateRangePickerProps {
  dateRange: DateRange
  onChange: (dateRange: DateRange) => void
  label: string
  startLabel: string
  endLabel: string
}

function toDayPickerRange(dateRange: DateRange): DayPickerDateRange {
  return {
    from: parseISO(dateRange.startDate),
    to: parseISO(dateRange.endDate),
  }
}

function toAppDateRange(range: DayPickerDateRange | undefined): DateRange | null {
  if (!range?.from || !range.to) {
    return null
  }

  return {
    startDate: format(range.from, 'yyyy-MM-dd'),
    endDate: format(range.to, 'yyyy-MM-dd'),
  }
}

export function DateRangePicker({ dateRange, endLabel, label, onChange, startLabel }: DateRangePickerProps) {
  const [selectedRange, setSelectedRange] = useState<DayPickerDateRange | undefined>(() => toDayPickerRange(dateRange))

  useEffect(() => {
    setSelectedRange(toDayPickerRange(dateRange))
  }, [dateRange])

  const handleSelect = (range: DayPickerDateRange | undefined) => {
    setSelectedRange(range)

    const nextDateRange = toAppDateRange(range)

    if (nextDateRange) {
      onChange(nextDateRange)
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          aria-label={label}
          className="justify-start px-2.5 font-normal"
          type="button"
          variant="outline"
        >
          <CalendarIcon />
          {selectedRange?.from ? (
            selectedRange.to ? (
              <>
                <span className="sr-only">{startLabel}</span>
                {format(selectedRange.from, 'LLL dd, y')} -{' '}
                <span className="sr-only">{endLabel}</span>
                {format(selectedRange.to, 'LLL dd, y')}
              </>
            ) : (
              format(selectedRange.from, 'LLL dd, y')
            )
          ) : (
            <span>Pick a date</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          defaultMonth={selectedRange?.from}
          mode="range"
          numberOfMonths={2}
          onSelect={handleSelect}
          selected={selectedRange}
        />
      </PopoverContent>
    </Popover>
  )
}
