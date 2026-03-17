import { useEffect, useCallback } from 'react';
import {
  X, MapPin, Calendar, Clock, DollarSign,
  ExternalLink, Share2, Heart, Tag
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import type { Activity } from '../types/activity';
import { CATEGORY_CONFIG } from '../utils/constants';

interface ActivityModalProps {
  activity: Activity;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  allActivities?: Activity[];
  onOpen?: (activity: Activity) => void;
}

export function ActivityModal({ activity, isSaved, onToggleSave, onClose, allActivities = [], onOpen }: ActivityModalProps) {
  const similar = allActivities
    .filter(a => a.id !== activity.id && (
      a.category === activity.category ||
      a.location.city === activity.location.city ||
      a.tags.some(t => activity.tags.includes(t))
    ))
    .slice(0, 3);
  const config = CATEGORY_CONFIG[activity.category];
  const isFree = activity.registration.fee === 0;

  const formatDate = (d: string) => d ? format(parseISO(d), 'MMMM d, yyyy') : '';

  const handleShare = async () => {
    const text = `${activity.title} — ${activity.provider}\n${activity.sourceUrl}`;
    if (navigator.share) {
      await navigator.share({ title: activity.title, url: activity.sourceUrl, text }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(text).catch(() => {});
      alert('Link copied to clipboard!');
    }
  };

  const handleKey = useCallback(
    (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [handleKey]);

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${activity.location.address}, ${activity.location.city}, ${activity.location.state} ${activity.location.zip}`
  )}`;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header" style={{ borderTop: `4px solid ${config.color}` }}>
          <div className="modal-badges">
            <span className="category-badge" style={{ backgroundColor: config.color }}>
              {config.icon} {config.label}
            </span>
            {isFree && <span className="free-badge">Free</span>}
          </div>
          <div className="modal-header-actions">
            <button
              className={`modal-save-btn${isSaved ? ' saved' : ''}`}
              onClick={() => onToggleSave(activity.id)}
              title={isSaved ? 'Remove from saved' : 'Save'}
            >
              <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            <button className="modal-share-btn" onClick={handleShare} title="Share">
              <Share2 size={18} />
            </button>
            <button className="modal-close" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal-body">
          <h2 className="modal-title">{activity.title}</h2>
          <p className="modal-provider">{activity.provider}</p>
          <p className="modal-description">{activity.description}</p>

          <div className="modal-details">
            <div className="modal-detail">
              <MapPin size={16} />
              <div>
                <strong>{activity.location.name}</strong>
                <span>{activity.location.address}, {activity.location.city}, {activity.location.state} {activity.location.zip}</span>
                <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="map-link">
                  View on map →
                </a>
              </div>
            </div>

            <div className="modal-detail">
              <Calendar size={16} />
              <div>
                <strong>
                  {formatDate(activity.schedule.startDate)}
                  {activity.schedule.endDate !== activity.schedule.startDate &&
                    ` – ${formatDate(activity.schedule.endDate)}`}
                </strong>
                <span>{activity.schedule.days.join(', ')}</span>
                {activity.registration.deadline && (
                  <span className="deadline-text">
                    Registration deadline: {formatDate(activity.registration.deadline)}
                  </span>
                )}
              </div>
            </div>

            <div className="modal-detail">
              <Clock size={16} />
              <div><strong>{activity.schedule.time}</strong></div>
            </div>

            <div className="modal-detail">
              <DollarSign size={16} />
              <div>
                <strong>{isFree ? 'Free' : `$${activity.registration.fee}`}</strong>
                <span>{activity.registration.feeDescription}</span>
              </div>
            </div>

            <div className="modal-detail">
              <Tag size={16} />
              <div>
                <strong>Ages {activity.ageMin}–{activity.ageMax}</strong>
              </div>
            </div>
          </div>

          {/* Map embed */}
          <div className="modal-map">
            <iframe
              title="Activity location map"
              src={`https://www.google.com/maps?q=${encodeURIComponent(
                `${activity.location.address}, ${activity.location.city}, ${activity.location.state}`
              )}&output=embed`}
              width="100%"
              height="200"
              style={{ border: 0, borderRadius: 8 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {/* Tags */}
          <div className="card-tags">
            {activity.tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
          </div>

          {/* Similar Activities */}
          {similar.length > 0 && onOpen && (
            <div className="similar-activities">
              <h4>Similar Activities</h4>
              <div className="similar-list">
                {similar.map(a => {
                  const cfg = CATEGORY_CONFIG[a.category];
                  return (
                    <button key={a.id} className="similar-item" onClick={() => onOpen(a)}>
                      <span className="similar-badge" style={{ backgroundColor: cfg.color }}>
                        {cfg.icon}
                      </span>
                      <div className="similar-info">
                        <strong>{a.title}</strong>
                        <span>{a.provider} · {a.location.city}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          {activity.registration.required && activity.registration.url && (
            <a href={activity.registration.url} target="_blank" rel="noopener noreferrer" className="register-btn">
              Register Now <ExternalLink size={14} style={{ display: 'inline', marginLeft: 4 }} />
            </a>
          )}
          <a href={activity.sourceUrl} target="_blank" rel="noopener noreferrer" className="source-link">
            Source: {activity.source}
          </a>
        </div>
      </div>
    </div>
  );
}
