'use client';

import { MAX_PER_TIER, TICKET_TIERS } from '../../data/show';
import type { CartItem, TicketTierId } from '../../types';
import { formatVND } from '../../utils/format';
import { Button } from '../common/Button';

interface Props {
  items: CartItem[];
  onQty: (tierId: TicketTierId, qty: number) => void;
}

export function TicketSelector({ items, onQty }: Props) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Bước 2</p>
          <h3 className="panel-title">Chọn hạng vé</h3>
        </div>
        <span className="pill">Tối đa {MAX_PER_TIER} vé/hạng</span>
      </div>
      <div className="tier-list">
        {TICKET_TIERS.map((tier) => {
          const qty = items.find((i) => i.tierId === tier.id)?.quantity ?? 0;
          return (
            <div key={tier.id} className="tier-card" style={{ ['--tier' as string]: tier.color }}>
              <div className="tier-top">
                <div>
                  <div className="tier-name-row">
                    <span className="tier-dot" />
                    <h4 className="tier-name">{tier.name}</h4>
                  </div>
                  <p className="tier-desc">{tier.description}</p>
                </div>
                <div className="tier-price">{formatVND(tier.price)}</div>
              </div>
              <div className="tier-perks">
                {tier.perks.map((p) => <span key={p} className="perk">{p}</span>)}
              </div>
              <div className="tier-actions">
                <span className="tier-qty-label">Số lượng</span>
                <div className="qty-control">
                  <Button variant="soft" aria-label={`Giảm ${tier.name}`} onClick={() => onQty(tier.id, qty - 1)} disabled={qty === 0}>−</Button>
                  <span className="qty-value" aria-live="polite">{qty}</span>
                  <Button variant="soft" aria-label={`Tăng ${tier.name}`} onClick={() => onQty(tier.id, qty + 1)} disabled={qty >= MAX_PER_TIER}>+</Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
