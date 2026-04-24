import { useState, useEffect, useCallback, useMemo } from "react";
import { getRaffleBySlug, getRaffleTickets } from "@/lib/api";

export function useTicketSelector(slug) {
  const [raffle, setRaffle] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [totalTickets, setTotalTickets] = useState(0);
  const [error, setError] = useState(null);

  const fetchRaffle = useCallback(async () => {
    try {
      const r = await getRaffleBySlug(slug);
      setRaffle(r.data);
      return r.data;
    } catch (err) {
      setError("No se pudo cargar el sorteo");
      return null;
    }
  }, [slug]);

  const fetchTickets = useCallback(async (raffleId, pg = 0) => {
    try {
      const r = await getRaffleTickets(raffleId, pg, 500);
      if (pg === 0) setTickets(r.data.tickets);
      else setTickets((prev) => [...prev, ...r.data.tickets]);
      setHasMore(r.data.has_more);
      setTotalTickets(r.data.total);
    } catch (err) {
      setError("No se pudieron cargar los boletos");
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchRaffle().then((r) => {
      if (r) fetchTickets(r.id, 0).finally(() => setLoading(false));
      else setLoading(false);
    });
  }, [fetchRaffle, fetchTickets]);

  const loadMore = useCallback(() => {
    if (raffle && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchTickets(raffle.id, nextPage);
    }
  }, [raffle, hasMore, page, fetchTickets]);

  const toggleTicket = useCallback((num) => {
    setSelected((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  }, []);

  const selectRandom = useCallback((count) => {
    const available = tickets.filter(
      (t) => t.status === "available" && !selected.includes(t.number)
    );
    const shuffled = [...available].sort(() => Math.random() - 0.5);
    const pick = shuffled.slice(0, count).map((t) => t.number);
    setSelected((prev) => [...new Set([...prev, ...pick])]);
  }, [tickets, selected]);

  const clearSelection = useCallback(() => setSelected([]), []);

  const total = useMemo(
    () => (raffle ? selected.length * raffle.ticket_price : 0),
    [raffle, selected]
  );

  return {
    raffle, tickets, selected, loading, hasMore, totalTickets, error, total,
    loadMore, toggleTicket, selectRandom, clearSelection,
  };
}
