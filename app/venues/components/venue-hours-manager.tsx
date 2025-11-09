'use client'

import { useState, useTransition } from 'react'
import { Plus, Edit2, Trash2, Clock, Save, X } from 'lucide-react'
import { VenueHours, WEEKDAYS, TIME_SLOTS } from '@/lib/types/database'
import { 
  createVenueHoursAction, 
  updateVenueHoursAction, 
  deleteVenueHoursAction 
} from '../[id]/hours/actions'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'

interface VenueHoursManagerProps {
  venueId: number
  initialHours: VenueHours[]
  className?: string
}

interface EditingHours {
  id?: number
  weekday: number
  open_time: string
  close_time: string
}

export function VenueHoursManager({ venueId, initialHours, className }: VenueHoursManagerProps) {
  const [hours, setHours] = useState<VenueHours[]>(initialHours)
  const [editingHours, setEditingHours] = useState<EditingHours | null>(null)
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()

  const handleAddHours = () => {
    // Find first available weekday
    const usedWeekdays = hours.map(h => h.weekday)
    const availableWeekday = WEEKDAYS.find(day => !usedWeekdays.includes(day.value))
    
    if (!availableWeekday) {
      toast({
        title: "All days covered",
        description: "You've already set hours for all days of the week",
        variant: "destructive",
      })
      return
    }

    setEditingHours({
      weekday: availableWeekday.value,
      open_time: '09:00',
      close_time: '17:00'
    })
  }

  const handleEditHours = (hoursItem: VenueHours) => {
    setEditingHours({
      id: hoursItem.id,
      weekday: hoursItem.weekday,
      open_time: hoursItem.open_time,
      close_time: hoursItem.close_time
    })
  }

  const handleSaveHours = async () => {
    if (!editingHours) return

    // Validate times
    if (editingHours.open_time >= editingHours.close_time) {
      toast({
        title: "Invalid times",
        description: "Opening time must be before closing time",
        variant: "destructive",
      })
      return
    }

    startTransition(async () => {
      try {
        if (editingHours.id) {
          // Update existing hours using Server Action
          const updated = await updateVenueHoursAction(editingHours.id, venueId, {
            weekday: editingHours.weekday,
            open_time: editingHours.open_time,
            close_time: editingHours.close_time
          })
          setHours(prev => prev.map(h => h.id === editingHours.id ? updated : h))
          toast({
            title: "Success",
            description: "Opening hours updated successfully",
          })
        } else {
          // Create new hours using Server Action
          const created = await createVenueHoursAction(venueId, {
            weekday: editingHours.weekday,
            open_time: editingHours.open_time,
            close_time: editingHours.close_time
          })
          setHours(prev => [...prev, created].sort((a, b) => a.weekday - b.weekday))
          toast({
            title: "Success",
            description: "Opening hours added successfully",
          })
        }
        
        setEditingHours(null)
      } catch (err) {
        console.error('Error saving venue hours:', err)
        toast({
          title: "Error",
          description: "Failed to save opening hours",
          variant: "destructive",
        })
      }
    })
  }

  const handleDeleteHours = async (hoursId: number) => {
    startTransition(async () => {
      try {
        await deleteVenueHoursAction(hoursId, venueId)
        setHours(prev => prev.filter(h => h.id !== hoursId))
        toast({
          title: "Success",
          description: "Opening hours deleted successfully",
        })
      } catch (err) {
        console.error('Error deleting venue hours:', err)
        toast({
          title: "Error",
          description: "Failed to delete opening hours",
          variant: "destructive",
        })
      }
    })
  }

  const handleCancelEdit = () => {
    setEditingHours(null)
  }

  const getAvailableWeekdays = () => {
    const usedWeekdays = hours
      .filter(h => editingHours?.id !== h.id)
      .map(h => h.weekday)
    
    return WEEKDAYS.filter(day => !usedWeekdays.includes(day.value))
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Manage Opening Hours
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Hours Button */}
        {!editingHours && hours.length < 7 && (
          <Button onClick={handleAddHours} variant="outline" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Opening Hours
          </Button>
        )}

        {/* Editing Form */}
        {editingHours && (
          <div className="p-4 border rounded-lg space-y-4">
            <div className="space-y-2">
              <Label>Day of Week</Label>
              <Select
                value={editingHours.weekday.toString()}
                onValueChange={(value) => 
                  setEditingHours(prev => prev ? { ...prev, weekday: parseInt(value) } : null)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {getAvailableWeekdays().map((day) => (
                    <SelectItem key={day.value} value={day.value.toString()}>
                      {day.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Opening Time</Label>
                <Select
                  value={editingHours.open_time}
                  onValueChange={(value) => 
                    setEditingHours(prev => prev ? { ...prev, open_time: value } : null)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Closing Time</Label>
                <Select
                  value={editingHours.close_time}
                  onValueChange={(value) => 
                    setEditingHours(prev => prev ? { ...prev, close_time: value } : null)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={handleSaveHours} 
                disabled={isPending}
                size="sm"
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              <Button 
                onClick={handleCancelEdit} 
                variant="outline" 
                size="sm"
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Hours List */}
        <div className="space-y-2">
          {hours.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No opening hours set. Add some to help customers know when your venue is available.
            </p>
          ) : (
            hours.map((hoursItem) => {
              const weekday = WEEKDAYS.find(d => d.value === hoursItem.weekday)
              
              return (
                <div 
                  key={hoursItem.id} 
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <span className="font-medium">{weekday?.label}</span>
                    <span className="text-muted-foreground ml-2">
                      {hoursItem.open_time} - {hoursItem.close_time}
                    </span>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEditHours(hoursItem)}
                      disabled={!!editingHours}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteHours(hoursItem.id)}
                      disabled={!!editingHours}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
} 