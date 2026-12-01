import { useEffect, useState } from 'react';
import { BottomNav, type AppScreen } from './components/BottomNav';
import { CategoryExplorerScreen } from './components/screens/CategoryExplorerScreen';
import { ChatSchedulerScreen } from './components/screens/ChatSchedulerScreen';
import { HomeMarketScreen } from './components/screens/HomeMarketScreen';
import { OnboardingScreen } from './components/screens/OnboardingScreen';
import { ProductDetailsScreen } from './components/screens/ProductDetailsScreen';
import { SellItemScreen } from './components/screens/SellItemScreen';
import { StudentProfileScreen } from './components/screens/StudentProfileScreen';
import {
  SEED_APPOINTMENT,
  SEED_LISTINGS,
  SEED_PROFILE,
  SEED_REVIEWS,
} from './data/mockSeed';
import {
  DEFAULT_STUDENT_UUID,
  fetchChatAppointmentsFromSupabase,
  fetchListingsFromSupabase,
  fetchProfilesFromSupabase,
  fetchTradeReviewsFromSupabase,
  insertListingToSupabase,
  saveChatAppointmentToSupabase,
  subscribeListingsRealtime,
  updateListingInSupabase,
  upsertProfileToSupabase,
  type ChatAppointment,
  type Listing,
  type NewListingPayload,
  type Profile,
  type TradeReview,
} from './lib/supabase';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('onboarding');
  const [listings, setListings] = useState<Listing[]>(SEED_LISTINGS);
  const [isLoadingListings, setIsLoadingListings] = useState(true);
  const [realtimeConnected, setRealtimeConnected] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(
    SEED_LISTINGS[3]?.id || null,
  );
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set(['seed-103']));

  const [profile, setProfile] = useState<Profile>(SEED_PROFILE);
  const [appointment, setAppointment] = useState<ChatAppointment>(SEED_APPOINTMENT);
  const [reviews, setReviews] = useState<TradeReview[]>(SEED_REVIEWS);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  const showBanner = (msg: string) => {
    setBannerNotice(msg);
    setTimeout(() => setBannerNotice(null), 3200);
  };

  useEffect(() => {
    let active = true;

    async function hydrateFromSupabase() {
      setIsLoadingListings(true);
      const [listingsRes, profilesData, chatsData, reviewsData] = await Promise.all([
        fetchListingsFromSupabase(),
        fetchProfilesFromSupabase(),
        fetchChatAppointmentsFromSupabase(),
        fetchTradeReviewsFromSupabase(),
      ]);

      if (!active) return;

      if (!listingsRes.error && listingsRes.data.length > 0) {
        setListings(listingsRes.data);
        setSelectedListingId((prev) => prev || listingsRes.data[0].id);
      }

      if (profilesData.length > 0) {
        setProfile((prev) => ({ ...prev, ...profilesData[0] }));
      }
      if (chatsData.length > 0) {
        setAppointment((prev) => ({ ...prev, ...chatsData[0] }));
      }
      if (reviewsData.length > 0) {
        setReviews(reviewsData);
      }

      setIsLoadingListings(false);
    }

    void hydrateFromSupabase();

    const unsubscribe = subscribeListingsRealtime(
      (inserted) => {
        setRealtimeConnected(true);
        setListings((prev) => {
          const exists = prev.some((item) => item.id === inserted.id);
          if (exists) {
            return prev.map((item) => (item.id === inserted.id ? inserted : item));
          }
          return [inserted, ...prev];
        });
      },
      (updated) => {
        setRealtimeConnected(true);
        setListings((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
      },
      (deletedId) => {
        setRealtimeConnected(true);
        setListings((prev) => prev.filter((item) => item.id !== deletedId));
      },
    );

    setRealtimeConnected(true);

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const selectedListing =
    listings.find((item) => item.id === selectedListingId) || listings[0] || SEED_LISTINGS[0];

  const handleVerified = async (info: {
    name: string;
    portalEmail: string;
    majorYear: string;
    method: 'webmail' | 'student-id';
  }) => {
    const nextProfile: Profile = {
      ...profile,
      id: profile.id || DEFAULT_STUDENT_UUID,
      name: info.name,
      full_name: info.name,
      portal_email: info.portalEmail,
      major_year: info.majorYear,
      is_verified: true,
      portal_verified: true,
      student_id_verified: info.method === 'student-id' ? true : profile.student_id_verified,
    };
    setProfile(nextProfile);
    await upsertProfileToSupabase(nextProfile);
    setScreen('home');
    showBanner(`${info.majorYear} ${info.name}님, 인하공전 마켓 인증이 완료되었습니다.`);
  };

  const handleOpenListing = (listing: Listing) => {
    setSelectedListingId(listing.id);
    const nextViews = listing.view_count + 1;
    setListings((prev) =>
      prev.map((item) =>
        item.id === listing.id ? { ...item, view_count: nextViews } : item,
      ),
    );
    if (!listing.id.startsWith('seed-')) {
      void updateListingInSupabase(listing.id, { view_count: nextViews });
    }
    setScreen('details');
  };

  const handleToggleLike = (listing: Listing) => {
    const currentlyLiked = likedIds.has(listing.id);
    const nextLikes = Math.max(0, listing.like_count + (currentlyLiked ? -1 : 1));

    setLikedIds((prev) => {
      const next = new Set(prev);
      if (currentlyLiked) next.delete(listing.id);
      else next.add(listing.id);
      return next;
    });

    setListings((prev) =>
      prev.map((item) =>
        item.id === listing.id ? { ...item, like_count: nextLikes } : item,
      ),
    );

    if (!listing.id.startsWith('seed-')) {
      void updateListingInSupabase(listing.id, { like_count: nextLikes });
    }
  };

  const handleReserveAndChat = async (listing: Listing, chosenZone: string) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === listing.id
          ? {
              ...item,
              trade_status: 'reserved',
              urgency_badge: '예약중',
              campus_zone: chosenZone,
            }
          : item,
      ),
    );

    if (!listing.id.startsWith('seed-')) {
      await updateListingInSupabase(listing.id, {
        trade_status: 'reserved',
        urgency_badge: '예약중',
        campus_zone: chosenZone,
      });
    }

    const nextAppointment: ChatAppointment = {
      ...appointment,
      listing_id: listing.id,
      listing_title: listing.title,
      listing_price_krw: listing.price_krw,
      listing_image_url: listing.image_url,
      partner_name: listing.seller_name,
      partner_major: listing.department_tag,
      campus_zone: chosenZone,
      status: '약속 완료',
      messages: [
        ...(appointment.messages ?? []),
        {
          id: `sys-${Date.now()}`,
          sender: 'buyer',
          sender_name: profile.full_name || '이이나',
          text: `'${listing.title}' 안전예약 신청했습니다! ${chosenZone}에서 공강 시간 직거래 가능할까요?`,
          time_label: '방금 전',
          read: true,
        },
      ],
    };

    setAppointment(nextAppointment);
    await saveChatAppointmentToSupabase(nextAppointment);
    setScreen('chat');
  };

  const handleUpdateAppointment = async (updated: ChatAppointment) => {
    setAppointment(updated);
    await saveChatAppointmentToSupabase(updated);
  };

  const handleSubmitNewListing = async (
    payload: NewListingPayload,
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await insertListingToSupabase(payload);

    if (res.data) {
      const inserted = res.data;
      setListings((prev) => {
        const exists = prev.some((item) => item.id === inserted.id);
        return exists ? prev : [inserted, ...prev];
      });
      setSelectedCategory('전체');
      setScreen('home');
      showBanner('Supabase에 새 물품이 등록되어 피드에 즉시 반영되었습니다.');
      return { ok: true };
    }

    return {
      ok: false,
      error: res.error
        ? `Supabase 저장 실패: ${res.error}`
        : '물품 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.',
    };
  };

  const showNavShell =
    screen === 'home' || screen === 'categories' || screen === 'profile';

  const myListings = listings.filter(
    (l) =>
      l.seller_id === profile.id ||
      l.seller_name === (profile.full_name || profile.name || '이이나'),
  );

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-slate-900">
      {bannerNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl max-w-[92vw] text-center">
          {bannerNotice}
        </div>
      )}

      <div className={screen === 'onboarding' ? '' : 'lg:pl-64'}>
        {screen === 'onboarding' && (
          <OnboardingScreen
            onVerified={handleVerified}
            onQuickSkip={() => setScreen('home')}
          />
        )}

        {screen === 'home' && (
          <HomeMarketScreen
            listings={listings}
            likedIds={likedIds}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onToggleLike={handleToggleLike}
            onSelectListing={handleOpenListing}
            onNavigateProfile={() => setScreen('profile')}
            onNavigateChat={() => setScreen('chat')}
            isLoading={isLoadingListings}
            realtimeConnected={realtimeConnected}
          />
        )}

        {screen === 'categories' && (
          <CategoryExplorerScreen
            listings={listings}
            onPickCategory={(cat) => {
              setSelectedCategory(cat);
              setScreen('home');
            }}
            onPickDepartment={() => {
              setSelectedCategory('전체');
              setScreen('home');
            }}
          />
        )}

        {screen === 'details' && selectedListing && (
          <ProductDetailsScreen
            listing={selectedListing}
            isLiked={likedIds.has(selectedListing.id)}
            onToggleLike={handleToggleLike}
            onBack={() => setScreen('home')}
            onReserveAndChat={handleReserveAndChat}
            onViewSellerProfile={() => setScreen('profile')}
          />
        )}

        {screen === 'profile' && (
          <StudentProfileScreen
            profile={profile}
            myListings={myListings.length > 0 ? myListings : listings.slice(0, 4)}
            reviews={reviews}
            onSelectListing={handleOpenListing}
            onOpenOnboarding={() => setScreen('onboarding')}
          />
        )}

        {screen === 'chat' && (
          <ChatSchedulerScreen
            appointment={appointment}
            linkedListing={
              listings.find((l) => l.id === appointment.listing_id) || null
            }
            onBack={() => setScreen('home')}
            onViewListing={() => {
              const target = listings.find((l) => l.id === appointment.listing_id);
              if (target) {
                setSelectedListingId(target.id);
                setScreen('details');
              } else {
                setScreen('home');
              }
            }}
            onUpdateAppointment={handleUpdateAppointment}
          />
        )}

        {screen === 'sell' && (
          <SellItemScreen
            profile={profile}
            onBack={() => setScreen('home')}
            onSubmitListing={handleSubmitNewListing}
          />
        )}
      </div>

      {screen !== 'onboarding' && (
        <div className={showNavShell ? '' : 'hidden lg:block'}>
          <BottomNav
            activeScreen={screen}
            onNavigate={setScreen}
            unreadChatCount={1}
          />
        </div>
      )}
    </div>
  );
}
