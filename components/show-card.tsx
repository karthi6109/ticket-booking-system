"use client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { Clock, Users } from "lucide-react"

interface Show {
  id: number
  name: string
  show_type: string
  start_time: string
  total_seats: number
  available_seats: number
}

interface ShowCardProps {
  show: Show
  onBook: () => void
}

export function ShowCard({ show, onBook }: ShowCardProps) {
  const occupancyPercentage = ((show.total_seats - show.available_seats) / show.total_seats) * 100
  const isAlmostFull = occupancyPercentage > 80
  const isFull = show.available_seats === 0

  const typeColors = {
    BUS: "bg-purple-900 text-purple-200",
    MOVIE: "bg-red-900 text-red-200",
    DOCTOR: "bg-green-900 text-green-200",
  }

  return (
    <Card className="bg-slate-800 border-slate-700 overflow-hidden hover:border-slate-500 transition-colors">
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-white pr-2 line-clamp-2">{show.name}</h3>
          <span
            className={`px-2 py-1 rounded text-xs whitespace-nowrap font-medium ${typeColors[show.show_type as keyof typeof typeColors]}`}
          >
            {show.show_type}
          </span>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2 text-slate-400">
            <Clock className="w-4 h-4" />
            <span className="text-sm">{format(new Date(show.start_time), "MMM dd, yyyy HH:mm")}</span>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <Users className="w-4 h-4" />
            <span className="text-sm">
              {show.available_seats} seats available out of {show.total_seats}
            </span>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Occupancy</span>
            <span className="text-xs font-medium text-white">{Math.round(occupancyPercentage)}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                isFull ? "bg-red-600" : isAlmostFull ? "bg-yellow-500" : "bg-green-500"
              }`}
              style={{ width: `${occupancyPercentage}%` }}
            />
          </div>
        </div>

        <Button
          onClick={onBook}
          disabled={isFull}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed"
        >
          {isFull ? "Sold Out" : "Book Now"}
        </Button>
      </div>
    </Card>
  )
}
