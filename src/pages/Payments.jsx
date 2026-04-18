import React, {useMemo, useState} from 'react';

const PLANS = [
  {
    id: 'starter',
    title: 'Starter Care',
    amount: 1200,
    description: 'Monthly tele-consults and basic follow-up support for family care.',
  },
  {
    id: 'plus',
    title: 'Care Plus',
    amount: 3200,
    description: 'Priority booking, specialist referrals, and rapid diagnostics review.',
  },
  {
    id: 'premium',
    title: 'Premium Concierge',
    amount: 5800,
    description: 'Extended sessions, same-day escalations, and care coordination support.',
  },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(value);

const createFakeReceiptId = () => `TH-${Date.now().toString().slice(-8)}`;

const Payments = () => {
  const [selectedPlanId, setSelectedPlanId] = useState(PLANS[1].id);
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bkash');

  const [errorMessage, setErrorMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [receiptId, setReceiptId] = useState('');

  const selectedPlan = useMemo(
    () => PLANS.find((plan) => plan.id === selectedPlanId) || PLANS[0],
    [selectedPlanId],
  );

  const validateInputs = () => {
    if (!cardName.trim()) return 'Cardholder name is required.';
    if (cardNumber.replace(/\s+/g, '').length < 10) return 'Enter a valid account or card number.';
    if (!/^\d{2}\/\d{2}$/.test(expiry)) return 'Use expiry format MM/YY.';
    if (!/^\d{3,4}$/.test(cvv)) return 'Enter a valid CVV.';
    return '';
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSuccess(false);

    const validationMessage = validateInputs();
    if (validationMessage) {
      setErrorMessage(validationMessage);
      return;
    }

    setIsProcessing(true);

    window.setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      setReceiptId(createFakeReceiptId());
      setCardNumber('');
      setCvv('');
    }, 1800);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-headline font-bold text-on-surface mb-2">Payments</h1>
          <p className="text-on-surface-variant font-body">Secure healthcare billing flow for Bangladesh-focused clinics and care teams.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <section className="xl:col-span-2 bg-surface-container-lowest rounded-xl border border-outline-variant/30 p-6 shadow-sm">
          <h2 className="text-xl font-headline font-bold text-on-surface mb-4">Choose a Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {PLANS.map((plan) => {
              const isSelected = selectedPlanId === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-primary bg-primary-container/20 shadow-sm'
                      : 'border-outline-variant/30 bg-surface-container-low hover:border-primary/40'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-bold text-on-surface">{plan.title}</div>
                    {isSelected && <span className="material-symbols-outlined text-primary text-[18px]">check_circle</span>}
                  </div>
                  <div className="text-2xl font-headline font-bold text-primary mb-2">{formatCurrency(plan.amount)}</div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{plan.description}</p>
                </button>
              );
            })}
          </div>

          <h2 className="text-xl font-headline font-bold text-on-surface mb-4">Payment Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
            {[
              {id: 'bkash', label: 'bKash'},
              {id: 'nagad', label: 'Nagad'},
              {id: 'card', label: 'Card'},
            ].map((method) => {
              const isActive = paymentMethod === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={`rounded-lg border px-3 py-2 text-sm font-bold transition-colors ${
                    isActive
                      ? 'border-primary bg-primary-container/20 text-primary'
                      : 'border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {method.label}
                </button>
              );
            })}
          </div>

          {errorMessage && (
            <div className="mb-4 rounded-lg border border-error/20 bg-error-container/70 text-on-error-container px-4 py-3 text-sm">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">
                Account Holder Name
              </label>
              <input
                value={cardName}
                onChange={(event) => setCardName(event.target.value)}
                placeholder="John Doe"
                className="w-full px-4 py-3 rounded-lg border border-outline-variant/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">
                {paymentMethod === 'card' ? 'Card Number' : 'Wallet/Account Number'}
              </label>
              <input
                value={cardNumber}
                onChange={(event) => setCardNumber(event.target.value)}
                placeholder={paymentMethod === 'card' ? '4242 4242 4242 4242' : '01XXXXXXXXX'}
                className="w-full px-4 py-3 rounded-lg border border-outline-variant/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">Expiry</label>
                <input
                  value={expiry}
                  onChange={(event) => setExpiry(event.target.value)}
                  placeholder="MM/YY"
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">CVV</label>
                <input
                  value={cvv}
                  onChange={(event) => setCvv(event.target.value)}
                  placeholder={paymentMethod === 'card' ? '123' : 'OTP'}
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant/30 bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full mt-2 bg-primary text-on-primary rounded-lg px-5 py-3 font-bold hover:bg-primary-container transition-colors disabled:opacity-60"
            >
              {isProcessing ? 'Processing Payment...' : `Pay ${formatCurrency(selectedPlan.amount)}`}
            </button>
          </form>
        </section>

        <aside className="bg-surface-container-lowest rounded-xl border border-outline-variant/30 p-6 shadow-sm">
          <h3 className="text-lg font-headline font-bold text-on-surface mb-4">Order Summary</h3>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Plan</span>
              <span className="font-bold text-on-surface">{selectedPlan.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Amount</span>
              <span className="font-bold text-on-surface">{formatCurrency(selectedPlan.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Gateway Fee</span>
              <span className="font-bold text-on-surface">{formatCurrency(0)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Method</span>
              <span className="font-bold text-on-surface uppercase">{paymentMethod}</span>
            </div>
            <div className="border-t border-outline-variant/25 pt-3 flex justify-between text-base">
              <span className="font-bold text-on-surface">Total</span>
              <span className="font-bold text-primary">{formatCurrency(selectedPlan.amount)}</span>
            </div>
          </div>

          {isProcessing && (
            <div className="mt-6 rounded-lg border border-primary/20 bg-primary-container/20 p-4">
              <div className="flex items-center gap-3 text-primary font-bold">
                <div className="w-4 h-4 border-2 border-primary/40 border-t-primary rounded-full animate-spin" />
                Processing transaction...
              </div>
            </div>
          )}

          {isSuccess && (
            <div className="mt-6 rounded-lg border border-secondary/20 bg-secondary-container/30 p-4 text-sm">
              <div className="font-bold text-secondary mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                Payment successful
              </div>
              <p className="text-on-surface-variant mb-2">Reference: {receiptId}</p>
              <p className="text-on-surface-variant">Your payment record has been captured for billing confirmation.</p>
            </div>
          )}

          <div className="mt-6 rounded-lg border border-outline-variant/30 bg-surface-container-low p-4 text-xs text-on-surface-variant leading-relaxed">
            Bangladesh billing note: clinics commonly use bKash and Nagad for digital payments, often alongside card and billing desk support.
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Payments;