import {useCallback, useEffect, useState} from 'react';
import {formatDateVN} from './date.js';

export default function MyBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({startTime: '09:00', endTime: '10:00'});
  const [rescheduling, setRescheduling] = useState(false);
  const [rescheduleError, setRescheduleError] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/bookings?owner=Nam');
      if (!response.ok) throw new Error('Không tải được lịch của tôi');
      const data = await response.json();
      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async (scope = 'single') => {
    if (!confirmTarget) return;
    setCancelling(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${confirmTarget.id}/cancel`, {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({scope}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể hủy lịch');
      const cancelledIds = new Set(
        Array.isArray(result.cancelledIds) ? result.cancelledIds : [confirmTarget.id],
      );
      setBookings((prev) =>
        prev.map((item) => (cancelledIds.has(item.id) ? {...item, status: 'cancelled'} : item)),
      );
      setConfirmTarget(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  const openReschedule = (booking) => {
    setRescheduleTarget(booking);
    setRescheduleForm({startTime: booking.startTime, endTime: booking.endTime});
    setRescheduleError('');
  };

  const handleConfirmReschedule = async (event) => {
    event.preventDefault();
    if (!rescheduleTarget) return;
    setRescheduling(true);
    setRescheduleError('');
    try {
      const response = await fetch(`/api/bookings/${rescheduleTarget.id}/reschedule`, {
        method: 'PATCH',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(rescheduleForm),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể đổi giờ');
      setBookings((prev) =>
        prev.map((item) =>
          item.id === rescheduleTarget.id
            ? {...item, startTime: result.startTime, endTime: result.endTime}
            : item,
        ),
      );
      setRescheduleTarget(null);
    } catch (err) {
      setRescheduleError(err.message);
    } finally {
      setRescheduling(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {error && <p className="feedback error">{error}</p>}

      {loading ? (
        <p className="muted-text">Đang tải lịch đặt...</p>
      ) : bookings.length === 0 ? (
        <p className="muted-text">Chưa có lịch đặt nào.</p>
      ) : (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isBooked = booking.status === 'booked';
            return (
              <article key={booking.id} className="card">
                <h2 className="card-title">{booking.title}</h2>
                <p className="card-meta">{booking.roomName}</p>
                <p className="card-meta">
                  {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                </p>
                <div className="status-row">
                  <span className={`status-badge ${isBooked ? 'booked' : 'cancelled'}`}>
                    {isBooked ? 'Đã đặt' : 'Đã hủy'}
                  </span>
                  {booking.seriesId && <span className="series-badge">Lặp hằng tuần</span>}
                </div>
                {isBooked && (
                  <div className="card-actions card-actions-row">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => openReschedule(booking)}
                    >
                      Đổi giờ
                    </button>
                    <button
                      type="button"
                      className="btn-cancel"
                      onClick={() => setConfirmTarget(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {rescheduleTarget && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => !rescheduling && setRescheduleTarget(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reschedule-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="reschedule-dialog-title" className="modal-title">
              Đổi giờ lịch họp
            </h2>
            <p className="modal-body">
              {rescheduleTarget.title} · {rescheduleTarget.roomName} ({rescheduleTarget.date})
            </p>
            <form onSubmit={handleConfirmReschedule}>
              <div className="time-row">
                <label className="form-label">
                  <span>Từ</span>
                  <input
                    className="form-control"
                    type="time"
                    value={rescheduleForm.startTime}
                    onChange={(event) =>
                      setRescheduleForm({...rescheduleForm, startTime: event.target.value})
                    }
                  />
                </label>
                <label className="form-label">
                  <span>Đến</span>
                  <input
                    className="form-control"
                    type="time"
                    value={rescheduleForm.endTime}
                    onChange={(event) =>
                      setRescheduleForm({...rescheduleForm, endTime: event.target.value})
                    }
                  />
                </label>
              </div>
              {rescheduleError && <p className="feedback error">{rescheduleError}</p>}
              <div className="modal-actions" style={{marginTop: '16px'}}>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={rescheduling}
                  onClick={() => setRescheduleTarget(null)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-primary" disabled={rescheduling}>
                  {rescheduling ? 'Đang lưu...' : 'Lưu giờ mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmTarget && (
        <div className="modal-backdrop" role="presentation" onClick={() => !cancelling && setConfirmTarget(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-body">
              Bạn có chắc muốn hủy lịch &ldquo;{confirmTarget.title}&rdquo; tại {confirmTarget.roomName} vào{' '}
              {formatDateVN(confirmTarget.date)} ({confirmTarget.startTime}–{confirmTarget.endTime})?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={cancelling}
                onClick={() => setConfirmTarget(null)}
              >
                Quay lại
              </button>
              {confirmTarget.seriesId ? (
                <>
                  <button
                    type="button"
                    className="btn-cancel"
                    disabled={cancelling}
                    onClick={() => handleConfirmCancel('single')}
                  >
                    {cancelling ? 'Đang hủy...' : 'Chỉ hủy buổi này'}
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={cancelling}
                    onClick={() => handleConfirmCancel('following')}
                  >
                    {cancelling ? 'Đang hủy...' : 'Hủy các buổi còn lại'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  disabled={cancelling}
                  onClick={() => handleConfirmCancel('single')}
                >
                  {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
