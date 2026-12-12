export type Testimonial = {
  id: string;
  name: string;
  role: string;
  photoUrl: string;
  quote: string;
};

// Kosong sampai testimoni resmi tersedia; UI menampilkan placeholder, bukan identitas atau kutipan karangan.
export const testimonials: Testimonial[] = [];
