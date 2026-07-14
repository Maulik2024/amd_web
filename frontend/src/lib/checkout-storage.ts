const STORAGE_KEY = 'checkout-customer-details';

export type SavedCheckoutDetails = {
  businessName?: string;
  customerName?: string;
  mobileNumber?: string;
  gstNumber?: string;
};

export function loadCheckoutDetails(): SavedCheckoutDetails {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SavedCheckoutDetails;
    return {
      businessName: parsed.businessName ?? '',
      customerName: parsed.customerName ?? '',
      mobileNumber: parsed.mobileNumber ?? '',
      gstNumber: parsed.gstNumber ?? '',
    };
  } catch {
    return {};
  }
}

export function saveCheckoutDetails(details: SavedCheckoutDetails): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      businessName: details.businessName ?? '',
      customerName: details.customerName ?? '',
      mobileNumber: details.mobileNumber ?? '',
      gstNumber: details.gstNumber ?? '',
    }),
  );
}
