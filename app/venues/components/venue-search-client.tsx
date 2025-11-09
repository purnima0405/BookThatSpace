'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import { Venue } from '@/lib/types/database'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { VenueCard } from '@/app/venues/components/venue-card'
import { NoVenuesEmpty, NoSearchResultsEmpty } from '@/components/empty-state'

const CITIES = [
  { value: 'all', label: 'All Cities' },
  { value: 'blr', label: 'Bangalore' },
  { value: 'hyd', label: 'Hyderabad' }
] as const

interface VenueSearchClientProps {
  initialVenues: Venue[]
  initialCity?: string
  initialSearch?: string
}

export function VenueSearchClient({ 
  initialVenues, 
  initialCity = 'all', 
  initialSearch = '' 
}: VenueSearchClientProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearch)
  const [selectedCity, setSelectedCity] = useState(initialCity)
  const router = useRouter()
  const searchParams = useSearchParams()

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams(searchParams)
    
    if (selectedCity && selectedCity !== 'all') {
      params.set('city', selectedCity)
    } else {
      params.delete('city')
    }
    
    if (searchQuery) {
      params.set('search', searchQuery)
    } else {
      params.delete('search')
    }

    const newUrl = params.toString() ? `?${params.toString()}` : ''
    router.replace(`/venues${newUrl}`, { scroll: false })
  }, [selectedCity, searchQuery, router, searchParams])

  // Filter venues based on search query (client-side for instant feedback)
  const filteredVenues = useMemo(() => {
    return initialVenues.filter(venue =>
      venue.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      venue.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      venue.address?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [initialVenues, searchQuery])

  const handleRefresh = () => {
    router.refresh()
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setSelectedCity('all')
  }

  const hasActiveFilters = searchQuery || selectedCity !== 'all'

  return (
    <>
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1">
          <Input
            placeholder="Search venues by name, description, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="sm:w-48">
          <Select value={selectedCity} onValueChange={setSelectedCity}>
            <SelectTrigger>
              <SelectValue placeholder="Select city" />
            </SelectTrigger>
            <SelectContent>
              {CITIES.map((city) => (
                <SelectItem key={city.value} value={city.value}>
                  {city.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex justify-between items-center mb-6">
        <p className="text-muted-foreground">
          {`${filteredVenues.length} venues found`}
          {hasActiveFilters && (
            <Button 
              variant="link" 
              onClick={handleClearSearch}
              className="ml-2 h-auto p-0 text-primary"
            >
              Clear filters
            </Button>
          )}
        </p>
        {initialVenues.length > 0 && (
          <Button 
            variant="outline" 
            onClick={handleRefresh}
            size="sm"
          >
            Refresh
          </Button>
        )}
      </div>

      {/* Content */}
      {filteredVenues.length === 0 ? (
        <div className="py-12">
          {initialVenues.length === 0 ? (
            <NoVenuesEmpty />
          ) : (
            <NoSearchResultsEmpty onClearSearch={handleClearSearch} />
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVenues.map((venue) => (
            <VenueCard key={venue.id} venue={venue} />
          ))}
        </div>
      )}
    </>
  )
} 