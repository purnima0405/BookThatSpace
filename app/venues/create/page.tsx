'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useToast } from '@/hooks/use-toast'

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
import { LoadingButton } from '@/components/loading-button'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { PageContainer } from '@/components/page-container'
import { createVenueSchema, CreateVenueFormData } from '@/lib/validations/venue'
import { COMMON_AMENITIES } from '@/lib/types/database'
import { createVenueAction } from '@/app/actions/venue-actions'

const CITIES = [
  { value: 'blr', label: 'Bangalore' },
  { value: 'hyd', label: 'Hyderabad' }
] as const

export default function CreateVenuePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()

  const form = useForm<CreateVenueFormData>({
    resolver: zodResolver(createVenueSchema),
    defaultValues: {
      name: '',
      description: '',
      city: undefined,
      address: '',
      hourly_price: 500,
      capacity: 10,
      amenities: [],
    },
  })

  const onSubmit = async (data: CreateVenueFormData) => {
    startTransition(async () => {
      const result = await createVenueAction(data)
      
      if (result.success) {
        // Show success toast
        toast({
          title: "Venue created successfully!",
          description: "Your venue has been listed and is now available for bookings.",
        })
        
        // Redirect to the new venue page
        router.push(`/venues/${result.data?.id}`)
      } else {
        // Show error toast
        toast({
          title: "Error creating venue",
          description: result.error || 'Failed to create venue. Please try again.',
          variant: "destructive",
        })
      }
    })
  }

  return (
    <PageContainer variant="narrow">
      {/* Breadcrumbs */}
      <Breadcrumbs className="mb-4 md:mb-6" />
      
      {/* Standardized Header */}
      <div className="space-y-2 mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">List Your Space</h1>
        <p className="text-sm md:text-base text-muted-foreground">
          Share your space with event organizers and start earning
        </p>
      </div>

      {/* Form Container - Already constrained by narrow variant */}
      <div>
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
                      disabled={isPending}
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
                      disabled={isPending}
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

            {/* City & Address */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={isPending}>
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
                        disabled={isPending}
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormDescription>Maximum number of people</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Address */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter the complete address including landmarks"
                      className="min-h-[80px]"
                      disabled={isPending}
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Provide a detailed address to help guests find your venue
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
                      disabled={isPending}
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                    />
                  </FormControl>
                  <FormDescription>
                    Set your hourly rate. You can always change this later.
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
                      Select the amenities available at your venue
                    </FormDescription>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {COMMON_AMENITIES.map((amenity) => (
                      <FormField
                        key={amenity}
                        control={form.control}
                        name="amenities"
                        render={({ field }) => (
                          <FormItem
                            key={amenity}
                            className="flex flex-row items-start space-x-3 space-y-0"
                          >
                            <FormControl>
                              <Checkbox
                                disabled={isPending}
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
                        )}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit Button */}
            <div className="flex flex-col sm:flex-row gap-4">
              <LoadingButton 
                type="submit" 
                isLoading={isPending}
                loadingText="Creating venue..."
                className="flex-1"
              >
                Create Venue
              </LoadingButton>
              
              <Button 
                type="button" 
                variant="outline"
                disabled={isPending}
                onClick={() => router.back()}
                className="sm:w-auto"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </PageContainer>
  )
} 