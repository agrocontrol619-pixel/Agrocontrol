import './Badge.css';

const colorMap = {
  green: 'badge-green',
  blue: 'badge-blue',
  amber: 'badge-amber',
  red: 'badge-red',
  gray: 'badge-gray',
  teal: 'badge-teal',
};

export default function Badge({ label, color = 'gray' }) {
  return (
    <span className={`badge ${colorMap[color] || 'badge-gray'}`}>
      {label}
    </span>
  );
}
