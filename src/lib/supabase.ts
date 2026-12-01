import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://esdqwfzrzmfflppprwrk.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_p5PcROrfPP2n4xet97NRIg_nnQskCYt';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const MARKET_MEDIA_BUCKET = 'market-media';
export const DEFAULT_STUDENT_UUID = '11111111-2222-4333-8444-555555555555';

export interface Listing {
  id: string;
  seller_id: string | null;
  title: string;
  price_krw: number;
  original_price_krw: number | null;
  discount_rate_text: string | null;
  category: string;
  department_tag: string;
  seller_name: string;
  seller_major_year: string;
  seller_rating_text: string;
  campus_zone: string;
  recommended_zones: string[];
  urgency_badge: string | null;
  trade_status: 'available' | 'reserved' | 'completed';
  is_free_share: boolean;
  allow_price_offer: boolean;
  condition_checklist: string[];
  description: string | null;
  isbn_barcode: string | null;
  market_avg_price_krw: number | null;
  image_url: string;
  gallery_urls: string[];
  view_count: number;
  like_count: number;
  created_at: string;
}

export interface Profile {
  id: string;
  name?: string;
  full_name?: string;
  portal_email?: string;
  major_year?: string;
  department?: string;
  is_verified?: boolean;
  portal_verified?: boolean;
  student_id_verified?: boolean;
  manner_score?: number;
  manner_percent?: number;
  promise_rate?: string;
  response_speed?: string;
  condition_match?: string;
  praise_badges?: Array<{ icon?: string; label: string; count: number }>;
  avatar_url?: string | null;
  created_at?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'seller' | 'buyer' | 'system';
  sender_name: string;
  text: string;
  time_label: string;
  read?: boolean;
}

export interface ChatAppointment {
  id: string;
  listing_id: string;
  buyer_id?: string | null;
  seller_id?: string | null;
  listing_title?: string;
  listing_price_krw?: number;
  listing_image_url?: string;
  partner_name?: string;
  partner_major?: string;
  matched_day?: string;
  matched_time?: string;
  appointment_label?: string;
  campus_zone: string;
  status: string;
  messages?: ChatMessage[];
  created_at?: string;
}

export interface TradeReview {
  id: string;
  seller_id?: string | null;
  reviewer_name?: string;
  reviewer_major_year: string;
  reviewer_dept_badge?: string;
  rating: number;
  comment: string;
  item_title?: string;
  listing_title?: string;
  relative_time?: string;
  created_at?: string;
}

export type NewListingPayload = Omit<Listing, 'id' | 'created_at'>;

export function normalizeListing(row: Record<string, unknown>): Listing {
  const gallery = Array.isArray(row.gallery_urls)
    ? (row.gallery_urls as string[])
    : typeof row.gallery_urls === 'string'
      ? [row.gallery_urls]
      : [];

  const checklist = Array.isArray(row.condition_checklist)
    ? (row.condition_checklist as string[])
    : [];

  const zones = Array.isArray(row.recommended_zones)
    ? (row.recommended_zones as string[])
    : ['도서관 1층 로비', '학생회관 쉼터 앞', '7호관 종합관 출입구', '인하공전 정문 경비실'];

  const imageUrl = typeof row.image_url === 'string' ? row.image_url : '';

  return {
    id: String(row.id ?? crypto.randomUUID()),
    seller_id: row.seller_id ? String(row.seller_id) : null,
    title: String(row.title ?? ''),
    price_krw: Number(row.price_krw ?? 0),
    original_price_krw: row.original_price_krw != null ? Number(row.original_price_krw) : null,
    discount_rate_text: row.discount_rate_text ? String(row.discount_rate_text) : null,
    category: String(row.category ?? '전공서적'),
    department_tag: String(row.department_tag ?? '공통 교양'),
    seller_name: String(row.seller_name ?? '인하공전 학우'),
    seller_major_year: String(row.seller_major_year ?? '항공운항과 22학번'),
    seller_rating_text: String(row.seller_rating_text ?? '4.5 / 4.5 (A+)'),
    campus_zone: String(row.campus_zone ?? '도서관 1층 로비'),
    recommended_zones: zones,
    urgency_badge: row.urgency_badge ? String(row.urgency_badge) : null,
    trade_status:
      row.trade_status === 'reserved' || row.trade_status === 'completed'
        ? row.trade_status
        : 'available',
    is_free_share: Boolean(row.is_free_share),
    allow_price_offer: row.allow_price_offer !== undefined ? Boolean(row.allow_price_offer) : true,
    condition_checklist: checklist,
    description: row.description ? String(row.description) : null,
    isbn_barcode: row.isbn_barcode ? String(row.isbn_barcode) : null,
    market_avg_price_krw:
      row.market_avg_price_krw != null ? Number(row.market_avg_price_krw) : null,
    image_url: imageUrl,
    gallery_urls: gallery.length > 0 ? gallery : imageUrl ? [imageUrl] : [],
    view_count: Number(row.view_count ?? 0),
    like_count: Number(row.like_count ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function fetchListingsFromSupabase(): Promise<{
  data: Listing[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('listings')
    .select(
      'id, seller_id, title, price_krw, original_price_krw, discount_rate_text, category, department_tag, seller_name, seller_major_year, seller_rating_text, campus_zone, recommended_zones, urgency_badge, trade_status, is_free_share, allow_price_offer, condition_checklist, description, isbn_barcode, market_avg_price_krw, image_url, gallery_urls, view_count, like_count, created_at',
    )
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }
  return {
    data: (data ?? []).map((row) => normalizeListing(row as Record<string, unknown>)),
    error: null,
  };
}

export async function insertListingToSupabase(payload: NewListingPayload): Promise<{
  data: Listing | null;
  error: string | null;
}> {
  const insertRow = {
    seller_id: payload.seller_id || DEFAULT_STUDENT_UUID,
    title: payload.title,
    price_krw: payload.price_krw,
    original_price_krw: payload.original_price_krw,
    discount_rate_text: payload.discount_rate_text,
    category: payload.category,
    department_tag: payload.department_tag,
    seller_name: payload.seller_name,
    seller_major_year: payload.seller_major_year,
    seller_rating_text: payload.seller_rating_text,
    campus_zone: payload.campus_zone,
    recommended_zones: payload.recommended_zones,
    urgency_badge: payload.urgency_badge,
    trade_status: payload.trade_status,
    is_free_share: payload.is_free_share,
    allow_price_offer: payload.allow_price_offer,
    condition_checklist: payload.condition_checklist,
    description: payload.description,
    isbn_barcode: payload.isbn_barcode,
    market_avg_price_krw: payload.market_avg_price_krw,
    image_url: payload.image_url,
    gallery_urls: payload.gallery_urls,
    view_count: payload.view_count,
    like_count: payload.like_count,
  };

  let { data, error } = await supabase.from('listings').insert(insertRow).select().single();

  if (error && error.message.toLowerCase().includes('null value in column "id"')) {
    const withId = { id: crypto.randomUUID(), ...insertRow };
    const retry = await supabase.from('listings').insert(withId).select().single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    return { data: null, error: error.message };
  }

  return {
    data: data ? normalizeListing(data as Record<string, unknown>) : null,
    error: null,
  };
}

export async function updateListingInSupabase(
  id: string,
  patch: Partial<
    Pick<Listing, 'view_count' | 'like_count' | 'trade_status' | 'campus_zone' | 'urgency_badge'>
  >,
): Promise<void> {
  try {
    await supabase.from('listings').update(patch).eq('id', id);
  } catch {
    // Non-blocking UI sync
  }
}

export async function uploadImageToMarketMedia(
  file: File,
): Promise<{ url: string; uploadedToStorage: boolean; error?: string }> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safePath = `listings/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from(MARKET_MEDIA_BUCKET)
      .upload(safePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'image/jpeg',
      });

    if (!uploadError) {
      const { data: publicUrlData } = supabase.storage
        .from(MARKET_MEDIA_BUCKET)
        .getPublicUrl(safePath);
      if (publicUrlData?.publicUrl) {
        return { url: publicUrlData.publicUrl, uploadedToStorage: true };
      }
    }
    const fallbackUrl = await fileToCompressedDataUrl(file);
    return {
      url: fallbackUrl,
      uploadedToStorage: false,
      error: uploadError?.message,
    };
  } catch (err) {
    const fallbackUrl = await fileToCompressedDataUrl(file);
    return {
      url: fallbackUrl,
      uploadedToStorage: false,
      error: err instanceof Error ? err.message : 'Storage upload fallback',
    };
  }
}

function fileToCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      resolve(result);
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export async function fetchProfilesFromSupabase(): Promise<Profile[]> {
  try {
    const { data, error } = await supabase.from('profiles').select('*').limit(10);
    if (error || !data) return [];
    return data as Profile[];
  } catch {
    return [];
  }
}

export async function upsertProfileToSupabase(profile: Partial<Profile>): Promise<void> {
  try {
    await supabase.from('profiles').upsert({
      id: profile.id || DEFAULT_STUDENT_UUID,
      ...profile,
    });
  } catch {
    // Non-blocking if RLS restricts anon profile upsert
  }
}

export async function fetchChatAppointmentsFromSupabase(): Promise<ChatAppointment[]> {
  try {
    const { data, error } = await supabase
      .from('chat_appointments')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);
    if (error || !data) return [];
    return data as ChatAppointment[];
  } catch {
    return [];
  }
}

export async function saveChatAppointmentToSupabase(
  appointment: Partial<ChatAppointment>,
): Promise<void> {
  try {
    const payload = {
      id: appointment.id || crypto.randomUUID(),
      ...appointment,
    };
    await supabase.from('chat_appointments').upsert(payload);
  } catch {
    // Non-blocking fallback
  }
}

export async function fetchTradeReviewsFromSupabase(): Promise<TradeReview[]> {
  try {
    const { data, error } = await supabase
      .from('trade_reviews')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);
    if (error || !data) return [];
    return data as TradeReview[];
  } catch {
    return [];
  }
}

export function subscribeListingsRealtime(
  onInsert: (listing: Listing) => void,
  onUpdate: (listing: Listing) => void,
  onDelete: (id: string) => void,
): () => void {
  const channel = supabase
    .channel('listings-realtime-feed')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'listings' },
      (payload) => {
        if (payload.new) {
          onInsert(normalizeListing(payload.new as Record<string, unknown>));
        }
      },
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'listings' },
      (payload) => {
        if (payload.new) {
          onUpdate(normalizeListing(payload.new as Record<string, unknown>));
        }
      },
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: 'listings' },
      (payload) => {
        if (payload.old && 'id' in payload.old) {
          onDelete(String(payload.old.id));
        }
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
