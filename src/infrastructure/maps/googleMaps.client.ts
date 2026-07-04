export interface ReverseGeocodeResult {
  formattedAddress: string;
  city?: string;
  country?: string;
}

export async function reverseGeocode(lat: number, lng: number): Promise<ReverseGeocodeResult | null> {
  void lat;
  void lng;
  return null;
}
