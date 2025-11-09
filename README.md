# BookThatSpace - Venue Booking Platform

A modern venue booking platform that connects venue owners with event organizers. Built with Next.js, TypeScript, and Supabase.

## About This Project

I built BookThatSpace to solve the problem of finding and booking venues for small to medium events. The platform allows venue owners to list their spaces and event organizers to discover and book venues easily. It's designed specifically for the Indian market, focusing on Bangalore and Hyderabad initially.

The project demonstrates full-stack development skills using modern web technologies and follows best practices for scalable applications.

## Features

- **User Authentication**: Secure sign-up and login with role-based access control
- **Venue Management**: Complete venue listing system with hours, pricing, and capacity
- **Booking System**: Real-time availability checking and booking management
- **Owner Dashboard**: Analytics and booking management for venue owners
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Dark/Light Theme**: User preference support with theme switching

## Tech Stack

**Frontend:**
- Next.js 15 with App Router
- TypeScript for type safety
- Tailwind CSS for styling
- Radix UI components for accessibility
- React Hook Form with Zod validation

**Backend:**
- Supabase for database and authentication
- PostgreSQL with Row-Level Security
- Server Actions for data mutations
- Real-time subscriptions

## Getting Started

### Prerequisites

Make sure you have Node.js 18+ installed on your system.

### Installation

1. Clone the repository:
```bash
git clone https://github.com/purnima0405/BookThatSpace.git
cd BookThatSpace
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
bun install
```

3. Set up environment variables:
   - Create a `.env.local` file in the root directory
   - Get your Supabase project URL and anon key from your Supabase dashboard
   - Add them to the file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Set up the database:
   - Go to your Supabase project dashboard
   - Navigate to the SQL Editor
   - Run the SQL scripts from the `docs/` folder:
     - First run `docs/supabase-schema.sql`
     - Then run `docs/supabase-user-trigger.sql`

5. Start the development server:
```bash
npm run dev
```

The application will be available at http://localhost:3000

## Project Structure

```
app/
├── actions/          # Server actions for data mutations
├── auth/            # Authentication pages
├── bookings/        # Booking management
├── dashboard/       # Owner dashboard
├── venues/          # Venue pages
└── profile/         # User profile

components/
├── ui/              # Reusable UI components
└── shared/          # Shared components

lib/
├── supabase/        # Supabase configuration
├── types/           # TypeScript definitions
└── validations/     # Form validation schemas
```

## How It Works

### User Roles

**Organizer (Default):**
- Browse and search venues
- View venue details and availability
- Create and manage bookings
- Track booking history

**Venue Owner:**
- All organizer features
- Create and manage venue listings
- Set operating hours and pricing
- View booking requests and analytics
- Approve or reject bookings

Users are automatically promoted to "Owner" role when they create their first venue.

### Key Features Implementation

**Authentication:** Built using Supabase Auth with email/password. Row-level security ensures users can only access their own data.

**Booking System:** Real-time availability checking prevents double bookings. The system calculates available time slots based on venue hours and existing bookings.

**Dashboard:** Owners get insights into their bookings, revenue, and venue performance.

## Database Schema

The application uses PostgreSQL with the following main tables:
- `users` - User accounts with role management
- `venues` - Venue information and details
- `venue_hours` - Operating hours for each venue
- `bookings` - Booking records with status tracking

All tables have proper indexing and foreign key relationships. Row-level security policies ensure data isolation between users.

## Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Code Quality

The project follows TypeScript strict mode and includes comprehensive type definitions. All forms use Zod for runtime validation, and the UI components are built with accessibility in mind using Radix UI.

## Deployment

The application can be deployed to Vercel, Netlify, or any platform that supports Next.js. Make sure to set the environment variables in your deployment platform.

For Vercel deployment:
1. Connect your GitHub repository
2. Add environment variables in the Vercel dashboard
3. Deploy

## Future Improvements

Some features I'm planning to add:
- Payment integration with Razorpay
- Image upload system for venue photos
- Google Maps integration for location services
- Email notifications for booking updates
- Advanced search and filtering options
- Mobile app using React Native

## Challenges and Solutions

**Challenge:** Real-time availability checking
**Solution:** Implemented server-side availability calculation with proper database constraints to prevent race conditions.

**Challenge:** Role-based access control
**Solution:** Used Supabase Row-Level Security policies combined with client-side route protection.

**Challenge:** Mobile responsiveness
**Solution:** Built mobile-first using Tailwind CSS with careful attention to touch interactions.

## About the Developer

Hi! I'm Purnima Lakkoju, a full-stack developer passionate about building scalable web applications. This project showcases my skills in modern web development, database design, and user experience.

**Contact:**
- Email: purnima4.lakkoju@gmail.com
- GitHub: [purnima0405](https://github.com/purnima0405)

## Contributing

Feel free to submit issues and pull requests. If you have any questions about the codebase or want to contribute, please reach out!

## License

This project is open source and available under the MIT License.