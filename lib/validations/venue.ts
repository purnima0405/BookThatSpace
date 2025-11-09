import { z } from 'zod';

export const createVenueSchema = z.object({
  name: z
    .string()
    .min(1, 'Venue name is required')
    .min(3, 'Venue name must be at least 3 characters')
    .max(100, 'Venue name must be less than 100 characters'),
  
  description: z
    .string()
    .min(1, 'Description is required')
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description must be less than 500 characters'),
  
  city: z
    .enum(['blr', 'hyd'], {
      required_error: 'Please select a city',
      invalid_type_error: 'Please select a valid city'
    }),
  
  address: z
    .string()
    .min(1, 'Address is required')
    .min(10, 'Please provide a complete address')
    .max(200, 'Address must be less than 200 characters'),
  
  hourly_price: z
    .number({
      required_error: 'Hourly price is required',
      invalid_type_error: 'Please enter a valid price'
    })
    .min(100, 'Minimum price is ₹100 per hour')
    .max(10000, 'Maximum price is ₹10,000 per hour'),
  
  capacity: z
    .number({
      required_error: 'Capacity is required',
      invalid_type_error: 'Please enter a valid capacity'
    })
    .int('Capacity must be a whole number')
    .min(2, 'Minimum capacity is 2 people')
    .max(500, 'Maximum capacity is 500 people'),
  
  amenities: z
    .array(z.string())
    .min(1, 'Please select at least one amenity')
    .max(10, 'Maximum 10 amenities allowed')
});

export type CreateVenueFormData = z.infer<typeof createVenueSchema>; 