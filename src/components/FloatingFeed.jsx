import { useState, useEffect } from 'react';
import { liveWithdrawals, authStore } from '../store';

export default function FloatingFeed() {
  const user = authStore.getUser();
  const [items, setItems] = useState([]);

  useEffect(() => {
    // Duplicate items for seamless loop
    setItems([...liveWithdrawals, ...liveWithdrawals]);
  }, []);

  // Show for all users (landing, auth, dashboard)
  // if (!user) return null;

  return (
    <div className="ticker-wrapper">
      <div className="ticker-content">
        {items.map((w, i) => (
          <div key={i} className="ticker-item">
            <span className="ticker-badge">PAID</span>
            <span className="ticker-text">
              {w.amount.toLocaleString()} KSh → {w.phone} • {w.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
