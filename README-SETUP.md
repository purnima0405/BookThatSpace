# BookThatSpace - Venue Creation Setup Guide

## 🎉 What We've Built

You now have a complete venue creation form with:

### ✅ Infrastructure
- **React Hook Form + Zod** for form handling and validation
- **shadcn/ui components** for consistent, accessible UI
- **TypeScript types** for database entities
- **Database schema** ready for Supabase
- **Row Level Security policies** configured

### ✅ Features
- **Comprehensive venue form** with validation
- **Real-time form validation** with helpful error messages
- **Amenities selection** with checkboxes
- **City selection** (Bangalore/Hyderabad)
- **Price and capacity validation**
- **Auto-promotion** to "owner" role when creating first venue

## 📋 Next Steps

### 1. Set Up Your Database
Run the SQL in `docs/supabase-schema.sql` in your Supabase SQL Editor:
```sql
-- Copy and paste the contents of docs/supabase-schema.sql
-- This will create all tables, indexes, RLS policies, and triggers
```

### 2. Test the Form
1. Start your development server: `bun dev`
2. Visit `http://localhost:3000`
3. Click "List Your Space" in the navigation
4. Fill out the form and test validation

### 3. Environment Setup (Optional for now)
Add to your `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## 🏗️ What's Available

### Pages
- **`/`** - Homepage with navigation
- **`/venues/create`** - Venue creation form

### Form Features
- **Name**: 3-100 characters, required
- **Description**: 10-500 characters, required  
- **City**: Bangalore or Hyderabad dropdown
- **Address**: Complete address with textarea
- **Price**: ₹100-₹10,000 per hour
- **Capacity**: 2-500 people
- **Amenities**: 12 common amenities with checkboxes

### Database Integration
- Connects to Supabase `venues` table
- Auto-gets user ID from authentication
- Handles JSON amenities storage
- Redirects to venue page on success

## 🎯 Future Enhancements

### Immediate
1. **Image upload** (ImageKit integration)
2. **Operating hours** selection
3. **Google Places** address autocomplete
4. **Success toast** notifications

### Later
1. **Venue listing page** (`/venues`)
2. **Venue detail page** (`/venues/[id]`)
3. **Owner dashboard** (`/owner/venues`)
4. **Booking system**
5. **Payment integration**

## 🚀 Quick Test

1. Make sure your Supabase project is set up
2. Run the schema SQL
3. Start the dev server: `bun dev`
4. Navigate to `/venues/create`
5. Try submitting the form (both valid and invalid data)

The form should:
- ✅ Show validation errors in real-time
- ✅ Handle submission correctly
- ✅ Create venues in your database
- ✅ Auto-promote users to "owner" role

## 🐛 Troubleshooting

### Common Issues
1. **"Please log in to create a venue"**: Set up Supabase auth first
2. **Form validation errors**: Check the Zod schema in `lib/validations/venue.ts`
3. **Database errors**: Ensure you've run the schema SQL
4. **TypeScript errors**: Check imports and component exports

### Debug Mode
Add `console.log` in the `onSubmit` function to see form data:
```typescript
console.log('Form data:', data)
console.log('User:', user)
console.log('Venue created:', venue)
```

You're all set! The venue creation form is ready to use. 🎉 