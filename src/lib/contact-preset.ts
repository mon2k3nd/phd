export interface ContactPreset {
  scope?: string;
  budget?: string;
  noteHint?: string;
}

let latestContactPreset: ContactPreset | null = null;

/** Dispatches a contact pre-selection from Service or Engagement cards to ContactTabletForm. */
export function dispatchContactPreset(preset: ContactPreset): void {
  latestContactPreset = preset;
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<ContactPreset>("phd:select-contact", { detail: preset }),
    );
  }
}

export function getLatestContactPreset(): ContactPreset | null {
  return latestContactPreset;
}
