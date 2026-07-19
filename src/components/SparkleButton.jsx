import { Link } from 'react-router-dom';
import '../styles/SparkleButton.css';

function SparkleButton({ to, label, icon = '✨' }) {
  const letters = Array.from(label);

  return (
    <Link to={to} className="btn-53">
      <div className="original">{label}</div>
      <div className="letters" aria-hidden="true">
        {letters.map((letter, index) => (
          <span key={`${letter}-${index}`}>{letter === ' ' ? '\u00A0' : letter}</span>
        ))}
      </div>
    </Link>
  );
}

export default SparkleButton;
