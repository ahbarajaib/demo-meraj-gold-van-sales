import { X, ZoomIn, Download, ExternalLink } from 'lucide-react';
import { Btn } from './ui';

type ReceiptModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  imageSrc?: string;
  amount?: number;
  category?: string;
  notes?: string;
};

export function ReceiptModal({
  isOpen,
  onClose,
  title,
  imageSrc,
  amount,
  category,
  notes,
}: ReceiptModalProps) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(3px)',
        zIndex: 50,
        display: 'grid',
        placeItems: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="cd"
        style={{
          width: '100%',
          maxWidth: 440,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          overflow: 'hidden',
          background: '#ffffff',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          borderRadius: 20,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--bd)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <b style={{ fontSize: 16, display: 'block' }}>{title}</b>
            {category && (
              <span className="mu" style={{ fontSize: 12 }}>
                {category} {amount !== undefined ? `· AED ${amount.toFixed(2)}` : ''}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'var(--bg)',
              border: 'none',
              borderRadius: '50%',
              width: 32,
              height: 32,
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              color: 'var(--tx)',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Receipt Image Body */}
        <div
          style={{
            padding: 16,
            background: '#f8fafc',
            display: 'grid',
            placeItems: 'center',
            overflowY: 'auto',
            maxHeight: '60vh',
          }}
        >
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={title}
              style={{
                maxWidth: '100%',
                maxHeight: '52vh',
                objectFit: 'contain',
                borderRadius: 8,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: '1px solid #e2e8f0',
              }}
            />
          ) : (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--mu)' }}>
              No receipt image attached.
            </div>
          )}
        </div>

        {/* Footer info */}
        {notes && (
          <div style={{ padding: '12px 20px', background: '#fff', borderTop: '1px solid var(--bd)', fontSize: 13 }}>
            <span className="mu">Note: </span>
            <span>{notes}</span>
          </div>
        )}

        <div style={{ padding: '12px 20px', background: 'var(--bg)', borderTop: '1px solid var(--bd)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Btn small onClick={onClose}>Close</Btn>
        </div>
      </div>
    </div>
  );
}
