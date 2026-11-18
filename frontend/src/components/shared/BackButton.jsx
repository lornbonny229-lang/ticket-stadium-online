import { useNavigate } from 'react-router-dom';
import { IoArrowBack } from 'react-icons/io5';

/**
 * Reusable back button — calls navigate(-1) or a specific path
 * @param {string} to   - optional explicit path, falls back to navigate(-1)
 * @param {string} label - button label, default "Back"
 */
const BackButton = ({ to = null, label = 'Back', className = '' }) => {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => (to ? navigate(to) : navigate(-1))}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105 active:scale-95 ${className}`}
      style={{
        background: '#f0fdf4',
        color: '#166534',
        border: '1.5px solid #bbf7d0',
      }}
    >
      <IoArrowBack size={16} />
      {label}
    </button>
  );
};

export default BackButton;
