import { MapPin, Calendar, Clock, DollarSign, Heart } from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import type { Activity } from '../types/activity';
import { CATEGORY_CONFIG } from '../utils/constants';

interface ActivityCardProps {
  activity: Activity;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  onOpen?: (activity: Activity) => void;
}

export function ActivityCard({ activity, isSaved = false, onToggleSave, onOpen }: ActivityCardProps) {
  const config = CATEGORY_CONFIG[activity.category];
  const isFree = activity.registration.fee === 0;
  const daysUntilDeadline = activity.registration.deadline
    ? differenceInDays(parseISO(activity.registration.deadline), new Date())
    : null;
  const deadlineSoon = daysUntilDeadline !== null && daysUntilDeadline >= 0 && daysUntilDeadline <= 3;
  const deadlineCountdown =
    daysUntilDeadline === 0
      ? 'Deadline: Today!'
      : daysUntilDeadline === 1
      ? 'Deadline: 1 day left'
      : deadlineSoon
      ? `Deadline: ${daysUntilDeadline} days left`
      : null;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    return format(parseISO(dateStr), 'MMM d, yyyy');
  };

  return (
    <div
      className="activity-card"
      onClick={() => onOpen?.(activity)}
      onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && onOpen) { e.preventDefault(); onOpen(activity); }}}
      style={{ cursor: onOpen ? 'pointer' : 'default' }}
      tabIndex={onOpen ? 0 : undefined}
      role={onOpen ? 'button' : undefined}
      aria-label={onOpen ? `View details for ${activity.title}` : undefined}
    >
      {onToggleSave && (
        <button
          className={`save-btn${isSaved ? ' saved' : ''}`}
          onClick={e => { e.stopPropagation(); onToggleSave(activity.id); }}
          aria-label={isSaved ? 'Remove from saved' : 'Save activity'}
          title={isSaved ? 'Remove from saved' : 'Save activity'}
        >
          <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      )}
      <div className="card-badges">
        <span
          className="category-badge"
          style={{ backgroundColor: config.color }}
        >
          {config.icon} {config.label}
        </span>
        {isFree && <span className="free-badge">Free</span>}
        {deadlineCountdown && <span className="deadline-badge">⏰ {deadlineCountdown}</span>}
      </div>

      <h3 className="card-title">{activity.title}</h3>
      <p className="card-description">{activity.description}</p>

      <div className="card-details">
        <div className="detail-row">
          <MapPin size={16} />
          <span>{activity.location.name}, {activity.location.city}</span>
        </div>
        <div className="detail-row">
          <Calendar size={16} />
          <span>
            {formatDate(activity.schedule.startDate)}
            {activity.schedule.endDate !== activity.schedule.startDate &&
              ` - ${formatDate(activity.schedule.endDate)}`}
          </span>
        </div>
        <div className="detail-row">
          <Clock size={16} />
          <span>{activity.schedule.time} &middot; {activity.schedule.days.join(', ')}</span>
        </div>
        <div className="detail-row">
          <DollarSign size={16} />
          <span>{isFree ? 'Free' : `$${activity.registration.fee}`} &middot; {activity.registration.feeDescription}</span>
        </div>
      </div>

      <div className="card-meta">
        <span className="age-pill">Ages {activity.ageMin}-{activity.ageMax}</span>
        <span className="provider">{activity.provider}</span>
      </div>

      <div className="card-tags">
        {activity.tags.map(tag => (
          <span key={tag} className="tag">
            {tag}
          </span>
        ))}
      </div>

      <div className="card-actions" onClick={e => e.stopPropagation()}>
        {activity.registration.required && activity.registration.url && (
          <a
            href={activity.registration.url}
            target="_blank"
            rel="noopener noreferrer"
            className="register-btn"
          >
            Register
          </a>
        )}
        <a
          href={activity.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="source-link"
        >
          Source: {activity.source}
        </a>
      </div>
    </div>
  );
}
