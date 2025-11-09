
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { MapPin, Calendar, Users, Star } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-background to-secondary/20 py-20 px-4">
        <div className="mx-auto max-w-6xl text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            Find and Book Perfect{" "}
            <span className="text-primary">Venues</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Connect space owners with event organizers. Discover amazing venues for your events, meetings, and special occasions in Bangalore and Hyderabad.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/venues">Browse Venues</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/venues/create">List Your Space</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">How BookThatSpace Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Whether you&apos;re looking to book a venue or list your space, we make it simple and efficient.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <Card className="p-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  For Event Organizers
                </CardTitle>
                <CardDescription>
                  Find the perfect venue for your next event
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 mt-1 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">Browse Locations</h4>
                    <p className="text-sm text-muted-foreground">
                      Explore venues across Bangalore and Hyderabad
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 mt-1 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">Check Availability</h4>
                    <p className="text-sm text-muted-foreground">
                      See real-time availability and pricing
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Star className="h-4 w-4 mt-1 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">Book Instantly</h4>
                    <p className="text-sm text-muted-foreground">
                      Secure your booking with just a few clicks
                    </p>
                  </div>
                </div>
                <Button asChild className="w-full mt-4">
                  <Link href="/venues">Start Browsing</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  For Space Owners
                </CardTitle>
                <CardDescription>
                  Monetize your space during off-peak hours
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Users className="h-4 w-4 mt-1 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">List Your Space</h4>
                    <p className="text-sm text-muted-foreground">
                      Showcase your café, co-working space, or studio
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 mt-1 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">Manage Bookings</h4>
                    <p className="text-sm text-muted-foreground">
                      Control your availability and pricing
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Star className="h-4 w-4 mt-1 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">Earn Extra Income</h4>
                    <p className="text-sm text-muted-foreground">
                      Generate revenue from unused hours
                    </p>
                  </div>
                </div>
                <Button asChild variant="outline" className="w-full mt-4">
                  <Link href="/venues/create">List Your Space</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-secondary/30 py-20 px-4">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of organizers and owners who trust BookThatSpace for their venue needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/auth/sign-up">Sign Up Now</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/venues">Explore Venues</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
