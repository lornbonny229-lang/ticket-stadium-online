import { useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import {
  getSeatCategory,
  getSeatPrice,
  getSeatStatus,
  SEAT_CATEGORY_COLORS,
  type SeatCategory,
  type SeatRecord,
  type SeatStatus,
} from '../../types/seating';

type SortColumn = 'id' | 'section' | 'row' | 'seat_number' | 'category' | 'price' | 'status';
type CategoryFilter = 'All categories' | SeatCategory;
type StatusFilter = 'All statuses' | SeatStatus;

interface SeatPlanTableProps {
  seats: SeatRecord[];
  selectedSeatIds: Set<number>;
  eventPrice: number;
  onSeatToggle: (seat: SeatRecord) => void;
}

function getRow(seat: SeatRecord): string {
  return String(seat.seat_number).match(/R(\d+)/i)?.[1] ?? '—';
}

function seatStatus(seat: SeatRecord, selectedSeatIds: Set<number>): SeatStatus {
  if (selectedSeatIds.has(seat.id) && getSeatStatus(seat) === 'Available') return 'Selected';
  return getSeatStatus(seat);
}

const statusStyles: Record<SeatStatus, string> = {
  Available: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  Selected: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  Sold: 'bg-slate-100 text-slate-600 ring-slate-500/15',
  Reserved: 'bg-orange-50 text-orange-700 ring-orange-600/15',
};

export default function SeatPlanTable({
  seats,
  selectedSeatIds,
  eventPrice,
  onSeatToggle,
}: SeatPlanTableProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All categories');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All statuses');
  const [sort, setSort] = useState<{ column: SortColumn; descending: boolean }>({
    column: 'section',
    descending: false,
  });
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const filteredSeats = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const filtered = seats.filter((seat) => {
      const status = seatStatus(seat, selectedSeatIds);
      const matchesSearch = !normalizedSearch
        || String(seat.id).includes(normalizedSearch)
        || String(seat.seat_number).toLowerCase().includes(normalizedSearch)
        || seat.section.toLowerCase().includes(normalizedSearch)
        || getRow(seat).includes(normalizedSearch);
      const matchesCategory = categoryFilter === 'All categories'
        || getSeatCategory(seat) === categoryFilter;
      const matchesStatus = statusFilter === 'All statuses' || status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });

    const valueFor = (seat: SeatRecord): string | number => {
      switch (sort.column) {
        case 'id': return seat.id;
        case 'section': return seat.section;
        case 'row': return Number(getRow(seat)) || 0;
        case 'seat_number': return String(seat.seat_number);
        case 'category': return getSeatCategory(seat);
        case 'price': return getSeatPrice(seat, eventPrice);
        case 'status': return seatStatus(seat, selectedSeatIds);
      }
    };

    return filtered.sort((left, right) => {
      const leftValue = valueFor(left);
      const rightValue = valueFor(right);
      const result = typeof leftValue === 'number' && typeof rightValue === 'number'
        ? leftValue - rightValue
        : String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true });
      return sort.descending ? -result : result;
    });
  }, [seats, selectedSeatIds, search, categoryFilter, statusFilter, sort, eventPrice]);

  const pageCount = Math.max(1, Math.ceil(filteredSeats.length / pageSize));
  const visibleSeats = filteredSeats.slice(page * pageSize, (page + 1) * pageSize);
  const headers: Array<{ key: SortColumn; label: string }> = [
    { key: 'id', label: 'Seat ID' },
    { key: 'section', label: 'Section' },
    { key: 'row', label: 'Row' },
    { key: 'seat_number', label: 'Seat number' },
    { key: 'category', label: 'Category' },
    { key: 'price', label: 'Price' },
    { key: 'status', label: 'Status' },
  ];

  const changeSort = (column: SortColumn) => {
    setSort((current) => ({
      column,
      descending: current.column === column ? !current.descending : false,
    }));
    setPage(0);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-col gap-4 border-b border-slate-200 p-5 dark:border-slate-700 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Seat inventory</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose here or on the map — both views stay in sync.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(0); }}
              placeholder="Search ID, section or seat"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none ring-emerald-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-800 sm:w-56"
            />
          </label>
          <label className="relative">
            <select
              value={categoryFilter}
              onChange={(event) => { setCategoryFilter(event.target.value as CategoryFilter); setPage(0); }}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm outline-none ring-emerald-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-800 sm:w-40"
            >
              <option>All categories</option>
              <option>VIP</option>
              <option>Premium</option>
              <option>Standard</option>
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </label>
          <label className="relative">
            <select
              value={statusFilter}
              onChange={(event) => { setStatusFilter(event.target.value as StatusFilter); setPage(0); }}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm outline-none ring-emerald-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-800 sm:w-40"
            >
              <option>All statuses</option>
              <option>Available</option>
              <option>Selected</option>
              <option>Sold</option>
              <option>Reserved</option>
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </label>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
            <tr>
              {headers.map(({ key, label }) => (
                <th key={key} scope="col" className="px-5 py-3.5">
                  <button type="button" onClick={() => changeSort(key)} className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white">
                    {label}{sort.column === key && <span aria-hidden="true">{sort.descending ? '↓' : '↑'}</span>}
                  </button>
                </th>
              ))}
              <th scope="col" className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {visibleSeats.map((seat) => {
              const category = getSeatCategory(seat);
              const status = seatStatus(seat, selectedSeatIds);
              const selectable = getSeatStatus(seat) === 'Available';
              return (
                <tr key={seat.id} className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">#{seat.id}</td>
                  <td className="px-5 py-3.5 font-semibold">{seat.section}</td>
                  <td className="px-5 py-3.5">{getRow(seat)}</td>
                  <td className="px-5 py-3.5 font-medium">{seat.seat_number}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: SEAT_CATEGORY_COLORS[category] }} />
                      {category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold">${getSeatPrice(seat, eventPrice).toFixed(2)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[status]}`}>{status}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onSeatToggle(seat)}
                      disabled={!selectable}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${selectedSeatIds.has(seat.id) ? 'bg-sky-100 text-sky-700 hover:bg-sky-200' : selectable ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800'}`}
                    >
                      {selectedSeatIds.has(seat.id) ? 'Deselect' : selectable ? 'Select' : status}
                    </button>
                  </td>
                </tr>
              );
            })}
            {visibleSeats.length === 0 && (
              <tr><td colSpan={8} className="px-5 py-12 text-center text-slate-500">No seats match your search and filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <span>Showing {filteredSeats.length === 0 ? 0 : page * pageSize + 1}–{Math.min((page + 1) * pageSize, filteredSeats.length)} of {filteredSeats.length.toLocaleString()} seats</span>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40 dark:border-slate-700"><ChevronLeft size={16} /></button>
          <span className="min-w-20 text-center">Page {page + 1} of {pageCount}</span>
          <button type="button" aria-label="Next page" disabled={page + 1 >= pageCount} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40 dark:border-slate-700"><ChevronRight size={16} /></button>
        </div>
      </div>
    </section>
  );
}
