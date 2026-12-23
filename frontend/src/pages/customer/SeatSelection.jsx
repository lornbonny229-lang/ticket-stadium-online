import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

/**
 * SeatSelection — redirects old /events/:id/seats to /events/:id
 * The new booking flow uses a modal on the EventDetail page.
 */
const SeatSelection = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    navigate(`/events/${id}`, { replace: true });
  }, [id, navigate]);

  return null;
};

export default SeatSelection;
