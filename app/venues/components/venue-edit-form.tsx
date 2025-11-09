'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Venue, COMMON_AMENITIES } from '@/lib/types/database'
import { updateVenueAction } from '@/app/actions/venue-actions'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { useToast } from '@/hooks/use-toast'
import { createVenueSchema, CreateVenueFormData } from '@/lib/validations/venue'

const CITIES = [
  { value: 'blr', label: 'Bangalore' },
  { value: 'hyd', label: 'Hyderabad' }
] as const

interface VenueEditFormProps {
  venue: Venue
}

export function VenueEditForm({ venue }: VenueEditFormProps) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const { toast } = useToast()

  // Amenities are now consistently stored as string[] arrays
  const existingAmenities = venue.amenities || []

  const form = useForm<CreateVenueFormData>({
    resolver: zodResolver(createVenueSchema),
    defaultValues: {
      name: venue.name || '',
      description: venue.description || '',
      city: venue.city,
      address: venue.address || '',
      hourly_price: venue.hourly_price || 500,
      capacity: venue.capacity || 10,
      amenities: existingAmenities,
    },
  })

  const onSubmit = async (data: CreateVenueFormData) => {
    startTransition(async () => {
      try {
        const result = await updateVenueAction(venue.id.toString(), data)
        
        if (result.success) {
          toast({
            title: 'Success!',
            description: 'Your venue has been updated successfully.',
          })
          
          // Redirect to venue page
          router.push(`/venues/${venue.id}`)
        } else {
          toast({
            title: 'Error',
            description: result.error || 'Failed to update venue',
            variant: 'destructive',
          })
        }
      } catch (error) {
        console.error('Update failed:', error)
        
        toast({
          title: 'Error',
          description: 'An unexpected error occurred. Please try again.',
          variant: 'destructive',
        })
      }
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Venue Name */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Venue Name</FormLabel>
              <FormControl>
                <Input 
                  placeholder="e.g. Cozy Corner Café, Creative Studio Space" 
                  {...field} 
                />
              </FormControl>
              <FormDescription>
                Choose a name that describes your space clearly
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe your space, what makes it special, what type of events it's perfect for..."
                  className="min-h-[120px]"
                  {...field} 
                />
              </FormControl>
              <FormDescription>
                Help organizers understand why your space is perfect for their event
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* City & Capacity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>City</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a city" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CITIES.map((city) => (
                      <SelectItem key={city.value} value={city.value}>
                        {city.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="capacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Capacity</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="e.g. 25"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                  />
                </FormControl>
                <FormDescription>Maximum number of people</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Full Address */}
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Complete Address</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Full address including area, landmarks, and any specific directions..."
                  className="min-h-[80px]"
                  {...field} 
                />
              </FormControl>
              <FormDescription>
                Provide detailed address to help organizers find your space easily
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Hourly Price */}
        <FormField
          control={form.control}
          name="hourly_price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hourly Price (₹)</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  placeholder="e.g. 500"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                />
              </FormControl>
              <FormDescription>
                Price per hour in Indian Rupees (₹100 - ₹10,000)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Amenities */}
        <FormField
          control={form.control}
          name="amenities"
          render={() => (
            <FormItem>
              <div className="mb-4">
                <FormLabel className="text-base">Amenities</FormLabel>
                <FormDescription>
                  Select all amenities available at your venue
                </FormDescription>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {COMMON_AMENITIES.map((amenity) => (
                  <FormField
                    key={amenity}
                    control={form.control}
                    name="amenities"
                    render={({ field }) => {
                      return (
                        <FormItem
                          key={amenity}
                          className="flex flex-row items-start space-x-3 space-y-0"
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(amenity)}
                              onCheckedChange={(checked) => {
                                return checked
                                  ? field.onChange([...field.value, amenity])
                                  : field.onChange(
                                      field.value?.filter(
                                        (value) => value !== amenity
                                      )
                                    )
                              }}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal">
                            {amenity}
                          </FormLabel>
                        </FormItem>
                      )
                    }}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Submit Buttons */}
        <div className="flex gap-4 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => router.back()}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isPending}
            className="flex-1"
          >
            {isPending ? 'Updating Venue...' : 'Update Venue'}
          </Button>
        </div>
      </form>
    </Form>
  )
} 