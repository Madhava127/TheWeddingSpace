'use client';

export function PriceBreakdown({
  hall,
  foodAmount,
  foodCount = 0,
  decoration,
  photography,
  eventDate,
  guestCount,
  gstPercent = 18,
  advancePercent = 20,
}: {
  hall: any;
  foodAmount?: number;
  foodCount?: number;
  decoration?: any | null;
  photography?: any | null;
  eventDate?: string | null;
  guestCount?: number;
  gstPercent?: number;
  advancePercent?: number;
}) {
  const hallAmount = Number(hall?.base_price ?? 0);
  const resolvedFood = Number(foodAmount ?? 0);
  const decorationAmount = Number(decoration?.price ?? 0);
  const photographyAmount = Number(photography?.price ?? 0);
  const subtotal = hallAmount + resolvedFood + decorationAmount + photographyAmount;
  const gst = (subtotal * Number(gstPercent)) / 100;
  const total = subtotal + gst;
  const advance = (total * Number(advancePercent)) / 100;
  const balance = total - advance;

  return (
    <aside className="rounded-2xl border border-[#e8e2da] bg-white p-6 lg:sticky lg:top-[96px]">
      <h3 className="font-serif text-[26px] font-medium text-[#1f2430]">Your celebration</h3>

      <div className="mt-1.5 text-[12px] text-[#606875]">
        {eventDate
          ? new Date(`${eventDate}T00:00:00`).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })
          : 'Select a date'}
        {guestCount ? ` · ${guestCount} guests` : ''}
      </div>

      {hall ? (
        <div className="mt-4 border-b border-[#e8e2da] pb-4">
          <p className="font-serif text-[20px] font-medium text-[#1f2430] leading-tight">
            {hall.name}
          </p>
          {hall.city && <p className="mt-0.5 text-[12px] text-[#606875]">{hall.city}</p>}
        </div>
      ) : (
        <div className="mt-4 border-b border-[#e8e2da] pb-4 text-[13px] text-[#606875]">
          No venue selected yet.
        </div>
      )}

      <div className="mt-4 space-y-2.5 text-[13px]">
        <div className="flex items-center justify-between">
          <span className="text-[#606875]">Venue rental</span>
          <span className="font-medium text-[#1f2430]">₹{hallAmount.toLocaleString('en-IN')}</span>
        </div>

        {resolvedFood > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-[#606875]">
              Catering {foodCount > 0 ? `(${foodCount} ${foodCount === 1 ? 'dish' : 'dishes'})` : ''}
            </span>
            <span className="font-medium text-[#1f2430]">
              ₹{resolvedFood.toLocaleString('en-IN')}
            </span>
          </div>
        )}

        {decoration && (
          <div className="flex items-center justify-between">
            <span className="text-[#606875] truncate pr-2">{decoration.name}</span>
            <span className="font-medium text-[#1f2430] shrink-0">
              ₹{decorationAmount.toLocaleString('en-IN')}
            </span>
          </div>
        )}

        {photography && (
          <div className="flex items-center justify-between">
            <span className="text-[#606875] truncate pr-2">{photography.name}</span>
            <span className="font-medium text-[#1f2430] shrink-0">
              ₹{photographyAmount.toLocaleString('en-IN')}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#e8e2da] pt-2.5">
          <span className="text-[#606875]">Subtotal</span>
          <span className="font-medium text-[#1f2430]">₹{subtotal.toLocaleString('en-IN')}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[#606875]">GST ({gstPercent}%)</span>
          <span className="font-medium text-[#1f2430]">₹{gst.toLocaleString('en-IN')}</span>
        </div>

        <div className="flex items-center justify-between border-t border-[#e8e2da] pt-3 text-[15px] font-semibold">
          <span className="text-[#1f2430]">Total</span>
          <span className="text-[#9f2b4e]">₹{total.toLocaleString('en-IN')}</span>
        </div>

        <div className="rounded-xl bg-[#f6e6e1]/70 border border-[#e8cdc4] p-3.5 mt-2">
          <div className="flex items-center justify-between text-[13px] font-semibold">
            <span className="text-[#1f2430]">Advance ({advancePercent}%)</span>
            <span className="text-[#9f2b4e]">₹{advance.toLocaleString('en-IN')}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[12px] text-[#606875]">
            <span>Balance after advance</span>
            <span className="font-medium text-[#1f2430]">₹{balance.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-[16px] text-[#606875]">
        Final payable amount is calculated server-side when creating your Razorpay order.
      </p>
    </aside>
  );
}
