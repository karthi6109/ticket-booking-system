"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { format } from "date-fns"

interface Show {
  id: number
  name: string
  show_type: string
  start_time: string
  total_seats: number
  available_seats: number
}

export default function AdminDashboard() {
  const [shows, setShows] = useState<Show[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    show_type: "BUS",
    start_time: "",
    total_seats: "",
  })

  useEffect(() => {
    fetchShows()
    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchShows, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchShows = async () => {
    try {
      const res = await fetch("/api/shows")
      const data = await res.json()
      setShows(data)
      setLoading(false)
    } catch (error) {
      console.error("Error fetching shows:", error)
      toast.error("Failed to fetch shows")
      setLoading(false)
    }
  }

  const handleCreateShow = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.start_time || !formData.total_seats) {
      toast.error("Please fill in all fields")
      return
    }

    try {
      const res = await fetch("/api/shows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          show_type: formData.show_type,
          start_time: new Date(formData.start_time).toISOString(),
          total_seats: Number.parseInt(formData.total_seats),
        }),
      })

      if (res.ok) {
        toast.success("Show created successfully")
        setFormData({ name: "", show_type: "BUS", start_time: "", total_seats: "" })
        setIsDialogOpen(false)
        fetchShows()
      } else {
        toast.error("Failed to create show")
      }
    } catch (error) {
      console.error("Error creating show:", error)
      toast.error("Error creating show")
    }
  }

  const handleCleanup = async () => {
    try {
      const res = await fetch("/api/admin/cleanup", { method: "POST" })
      const data = await res.json()
      toast.success(`Cleanup completed: ${data.expiredBookingsCount} expired bookings marked as failed`)
      fetchShows()
    } catch (error) {
      console.error("Error during cleanup:", error)
      toast.error("Cleanup failed")
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-white">Admin Dashboard</h1>
          <div className="flex gap-4">
            <Button onClick={handleCleanup} variant="outline">
              Run Cleanup
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>Create New Show</Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-800 border-slate-700">
                <DialogHeader>
                  <DialogTitle className="text-white">Create New Show/Trip</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateShow} className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-white">
                      Show/Trip Name
                    </Label>
                    <Input
                      id="name"
                      placeholder="e.g., Express Bus - Mumbai to Delhi"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>

                  <div>
                    <Label htmlFor="type" className="text-white">
                      Type
                    </Label>
                    <Select
                      value={formData.show_type}
                      onValueChange={(val) => setFormData({ ...formData, show_type: val })}
                    >
                      <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        <SelectItem value="BUS">Bus</SelectItem>
                        <SelectItem value="MOVIE">Movie</SelectItem>
                        <SelectItem value="DOCTOR">Doctor Appointment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="datetime" className="text-white">
                      Start Date & Time
                    </Label>
                    <Input
                      id="datetime"
                      type="datetime-local"
                      value={formData.start_time}
                      onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>

                  <div>
                    <Label htmlFor="seats" className="text-white">
                      Total Seats
                    </Label>
                    <Input
                      id="seats"
                      type="number"
                      placeholder="e.g., 40"
                      value={formData.total_seats}
                      onChange={(e) => setFormData({ ...formData, total_seats: e.target.value })}
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>

                  <Button type="submit" className="w-full">
                    Create Show
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card className="bg-slate-800 border-slate-700">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-700 hover:bg-slate-700">
                  <TableHead className="text-slate-200">Name</TableHead>
                  <TableHead className="text-slate-200">Type</TableHead>
                  <TableHead className="text-slate-200">Start Time</TableHead>
                  <TableHead className="text-slate-200">Available / Total</TableHead>
                  <TableHead className="text-slate-200">Occupancy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow className="border-slate-700">
                    <TableCell colSpan={5} className="text-center py-8 text-slate-400">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : shows.length === 0 ? (
                  <TableRow className="border-slate-700">
                    <TableCell colSpan={5} className="text-center py-8 text-slate-400">
                      No shows available
                    </TableCell>
                  </TableRow>
                ) : (
                  shows.map((show) => (
                    <TableRow key={show.id} className="border-slate-700 hover:bg-slate-700">
                      <TableCell className="text-white">{show.name}</TableCell>
                      <TableCell className="text-slate-300">
                        <span className="px-2 py-1 bg-blue-900 text-blue-200 rounded text-sm">{show.show_type}</span>
                      </TableCell>
                      <TableCell className="text-slate-300">
                        {format(new Date(show.start_time), "MMM dd, yyyy HH:mm")}
                      </TableCell>
                      <TableCell className="text-white">
                        {show.available_seats} / {show.total_seats}
                      </TableCell>
                      <TableCell className="text-white">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-slate-700 rounded-full h-2">
                            <div
                              className="bg-green-500 h-2 rounded-full transition-all"
                              style={{
                                width: `${((show.total_seats - show.available_seats) / show.total_seats) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm">
                            {Math.round(((show.total_seats - show.available_seats) / show.total_seats) * 100)}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </main>
  )
}
