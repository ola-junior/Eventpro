import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiCalendar, HiLocationMarker, HiSearch, HiFilter, HiStar } from 'react-icons/hi';
import { eventsAPI } from '../../services/api';

const categories = [
  { value: '', label: 'All Categories' },
  { value: 'wedding', label: 'Weddings' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'birthday', label: 'Birthdays' },
  { value: 'concert', label: 'Concerts' },
  { value: 'conference', label: 'Conferences' },
  { value: 'festival', label: 'Festivals' },
];

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  useEffect(() => {
    fetchEvents();
  }, [pagination.page, category]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: 12 };
      if (search) params.search = search;
      if (category) params.category = category;
      const { data } = await eventsAPI.getAll(params);
      setEvents(data.data.events);
      setPagination(data.data.pagination);
    } catch (error) {
      console.error('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination({ ...pagination, page: 1 });
    fetchEvents();
  };

  return (
    <div className="min-h-screen bg-navy-50 dark:bg-navy-950 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-display font-bold text-navy-900 dark:text-white mb-4">
            Discover <span className="gradient-text">Amazing Events</span>
          </h1>
          <p className="text-navy-500 dark:text-navy-400 max-w-2xl mx-auto">
            Find and book tickets for incredible events near you
          </p>
        </div>

        {/* Search & Filter */}
        <div className="bg-white dark:bg-navy-900 rounded-xl p-6 shadow-lg mb-8 border border-navy-100 dark:border-navy-800">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-navy-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events..."
                className="input-field pl-12"
              />
            </div>
            <div className="relative">
              <HiFilter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-navy-400" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field pl-12 pr-10 appearance-none cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary">Search</button>
          </form>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-48 bg-navy-200 dark:bg-navy-700"></div>
                <div className="p-6">
                  <div className="h-6 bg-navy-200 dark:bg-navy-700 rounded mb-3"></div>
                  <div className="h-4 bg-navy-200 dark:bg-navy-700 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20">
            <HiCalendar className="w-16 h-16 text-navy-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-navy-900 dark:text-white mb-2">No events found</h3>
            <p className="text-navy-500">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, i) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/events/${event.slug}`} className="card group block">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={event.coverImage?.url || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800'}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {event.isFeatured && (
                      <span className="absolute top-3 left-3 px-3 py-1 bg-gold-500 text-navy-950 text-xs font-bold rounded-full">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-sm text-gold-500 mb-2">
                      <span className="px-2 py-0.5 bg-gold-500/10 rounded-full capitalize">{event.category}</span>
                      {event.averageRating > 0 && (
                        <span className="flex items-center gap-1">
                          <HiStar className="w-4 h-4" /> {event.averageRating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-navy-900 dark:text-white mb-2 group-hover:text-gold-500 transition-colors line-clamp-2">
                      {event.title}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-navy-500 dark:text-navy-400 mb-3">
                      <HiCalendar className="w-4 h-4" />
                      {new Date(event.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    {event.venue?.address?.city && (
                      <div className="flex items-center gap-2 text-sm text-navy-500 dark:text-navy-400">
                        <HiLocationMarker className="w-4 h-4" />
                        {event.venue.address.city}, {event.venue.address.country}
                      </div>
                    )}
                    <div className="mt-4 pt-4 border-t border-navy-100 dark:border-navy-800 flex items-center justify-between">
                      <span className="text-lg font-bold text-gold-500">
                        {event.isFree ? 'Free' : `$${event.lowestPrice || event.ticketTiers?.[0]?.price}`}
                      </span>
                      <span className="text-sm text-navy-500">
                        {event.availableTickets} tickets left
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center mt-12 gap-2">
            {[...Array(pagination.pages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPagination({ ...pagination, page: i + 1 })}
                className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                  pagination.page === i + 1
                    ? 'bg-gold-500 text-navy-950'
                    : 'bg-white dark:bg-navy-800 text-navy-600 dark:text-navy-400 hover:bg-navy-100 dark:hover:bg-navy-700'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
