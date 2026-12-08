import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Armchair,
  ArrowLeft,
  CalendarDays,
  CircleDollarSign,
  RotateCcw,
  Ticket,
  Users,
  MapPin,
} from 'lucide-react';
import CustomerLayout from '../../layouts/CustomerLayout';
import StadiumSeatMap from '../../components/StadiumSeatMap';
import SeatPlanTable from '../../components/seating/SeatPlanTable';
import VolleyballSeatMap from '../../components/seating/VolleyballSeatMap';
import toast from 'react-hot-toast';
import { getEventById } from '../../services/eventService';
import api from '../../api/axios';
import { getSeatPrice, getSeatStatus } from '../../types/seating';

const MAX_BOOKING_SEATS = 10;

const SeatSelection = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const storageKey = `stadium-seat-selection:${id}`;

  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectionStorageReady, setSelectionStorageReady] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectionStorageReady(false);

    const fetchEventAndSeats = async () => {
      const start = Date.now();
      try {
        const { data: eventData, error: eventError } = await getEventById(id);
        if (eventError || !eventData) {
          if (active) toast.error('Event not found');
          if (active) navigate('/events');
          return;
        }
        // Handle both { data: { ... } } and { data: { data: { ... } } } shapes
        const eventObj = eventData?.data?.id ? eventData.data : eventData?.data ?? eventData;

        const response = await api.get(`/events/${id}/available-seats`, { timeout: 30000 });
        const seatsData = response.data?.data?.seats ?? response.data?.data ?? [];
        const availableSeats = Array.isArray(seatsData) ? seatsData : [];

        if (!active) return;
        setEvent(eventObj);
        setSeats(availableSeats);

        let storedSeatIds = [];
        try {
          const stored = localStorage.getItem(storageKey);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) storedSeatIds = parsed;
            else throw new Error('Stored seat selection is not a list.');
          }
        } catch (storageError) {
          console.error('Unable to restore saved seat selection:', storageError);
          toast.error('Saved seat selection could not be restored.');
          localStorage.removeItem(storageKey);
        }

        const restoredSeats = availableSeats
          .filter((seat) => storedSeatIds.includes(seat.id) && getSeatStatus(seat) === 'Available')
          .slice(0, MAX_BOOKING_SEATS);
        setSelectedSeats(restoredSeats);
        setSelectionStorageReady(true);
      } catch (error) {
        console.error('Error loading seats:', error);
        if (active) toast.error('Failed to load seats');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchEventAndSeats();
    return () => { active = false; };
  }, [id, storageKey]);

  useEffect(() => {
    if (!selectionStorageReady) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(selectedSeats.map((seat) => seat.id)));
    } catch (storageError) {
      console.error('Unable to save seat selection:', storageError);
      toast.error('Your selection could not be saved on this device.');
    }
  }, [selectedSeats, selectionStorageReady, storageKey]);

  const selectedSeatIds = useMemo(
    () => new Set(selectedSeats.map((seat) => seat.id)),
    [selectedSeats],
  );
  const eventPrice = Number(event?.ticket_price) || 0;
  const calculateTotal = () => selectedSeats.reduce(
    (total, seat) => total + getSeatPrice(seat, eventPrice),
    0,
  );
  const availableCount = seats.filter((seat) => getSeatStatus(seat) === 'Available').length;
  const soldCount = seats.filter((seat) => getSeatStatus(seat) === 'Sold').length;
  const reservedCount = seats.filter((seat) => getSeatStatus(seat) === 'Reserved').length;

  const toggleSeat = (seat) => {
    const isSelected = selectedSeatIds.has(seat.id);
    if (!isSelected && getSeatStatus(seat) !== 'Available') return;

    if (isSelected) {
      setSelectedSeats((current) => current.filter((selected) => selected.id !== seat.id));
      return;
    }

    if (selectedSeats.length >= MAX_BOOKING_SEATS) {
      toast.error(`Maximum ${MAX_BOOKING_SEATS} seats per booking`);
      return;
    }
    setSelectedSeats((current) => [...current, seat]);
  };

  const resetSelection = () => setSelectedSeats([]);

  const proceedToCheckout = () => {
    if (selectedSeats.length === 0) {
      toast.error('Please select at least one seat');
      return;
    }

    navigate('/checkout', {
      state: { event, selectedSeats, totalAmount: calculateTotal() },
    });
  };

  if (!event) {
    return (
      <CustomerLayout>
        <div className="py-12 text-center">
          <p className="mb-4 text-slate-600 dark:text-slate-300">Event not found</p>
          <button type="button" onClick={() => navigate('/events')} className="btn-primary">Back to Events</button>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <main className="mx-auto max-w-7xl space-y-6">
        <header className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-800 px-6 py-7 text-white shadow-xl sm:px-9">
          <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border-[28px] border-white/5" />
          <div className="absolute -right-4 -top-16 h-56 w-56 rounded-full border border-white/10" />
          <div className="relative z-10">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-emerald-300">
              {event.sport_type === 'volleyball' ? 'Volleyball · seat selection' : 'Event · seat selection'}
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{event.event_name}</h1>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-emerald-50/90">
              <span className="flex items-center gap-2"><MapPin size={16} className="text-emerald-300" />{event.stadium?.stadium_name || 'Venue details coming soon'}</span>
              <span className="flex items-center gap-2"><CalendarDays size={16} className="text-emerald-300" />{new Date(event.event_date).toLocaleDateString()} · {event.start_time}</span>
              {event.stadium?.capacity && <span className="flex items-center gap-2"><Users size={16} className="text-emerald-300" />{Number(event.stadium.capacity).toLocaleString()} capacity</span>}
            </div>
          </div>
        </header>

        <section aria-label="Seat availability summary" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {[
            { label: 'Total seats', value: seats.length, icon: Armchair, color: 'text-slate-700 dark:text-slate-200' },
            { label: 'Available', value: availableCount, icon: Ticket, color: 'text-emerald-600 dark:text-emerald-400' },
            { label: 'Sold', value: soldCount, icon: Users, color: 'text-slate-500 dark:text-slate-400' },
            { label: 'Selected', value: selectedSeats.length, icon: Armchair, color: 'text-sky-600 dark:text-sky-400' },
            { label: 'Selected total', value: `$${calculateTotal().toFixed(2)}`, icon: CircleDollarSign, color: 'text-amber-600 dark:text-amber-400' },
          ].map(({ label, value, icon: Icon, color }) => (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 sm:text-sm">{label}</span>
                <Icon size={18} className={color} />
              </div>
              <p className={`mt-2 text-2xl font-extrabold ${color}`}>{typeof value === 'number' ? value.toLocaleString() : value}</p>
            </article>
          ))}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Choose your seats</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {reservedCount.toLocaleString()} reserved · Select up to {MAX_BOOKING_SEATS} available seats.
            </p>
          </div>
          <button
            type="button"
            onClick={resetSelection}
            disabled={selectedSeats.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw size={16} /> Reset selection
          </button>
        </div>

        {seats.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-12 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">No seats available for this event.</div>
        ) : event.sport_type === 'volleyball' ? (
          <VolleyballSeatMap seats={seats} selectedSeatIds={selectedSeatIds} onSeatToggle={toggleSeat} />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-5">
            <StadiumSeatMap
              seats={seats}
              event={event}
              selectedSeats={selectedSeats}
              onSeatToggle={toggleSeat}
            />
          </div>
        )}

        <SeatPlanTable
          seats={seats}
          selectedSeatIds={selectedSeatIds}
          eventPrice={eventPrice}
          onSeatToggle={toggleSeat}
        />

        <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 shadow-sm dark:border-emerald-900 dark:from-emerald-950/30 dark:to-slate-900 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Your booking</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {selectedSeats.length} of {MAX_BOOKING_SEATS} seats selected
                {selectedSeats.length > 0 && ` · ${selectedSeats.map((seat) => `${seat.section}-${seat.seat_number}`).join(', ')}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400">Subtotal · fees calculated at checkout</p>
                <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">${calculateTotal().toFixed(2)}</p>
              </div>
              <button
                type="button"
                onClick={proceedToCheckout}
                disabled={selectedSeats.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue to checkout
              </button>
            </div>
          </div>
        </section>

        <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white">
          <ArrowLeft size={16} /> Back to event
        </button>
      </main>
    </CustomerLayout>
  );
};

export default SeatSelection;
