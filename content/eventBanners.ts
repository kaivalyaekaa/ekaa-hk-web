// Event banners for the Schedule page. The carousel appears above everything
// else, two sizes (laptop-wide + phone-roughly-16:9) per banner, optional
// link. With no banners, the slot is hidden entirely (brief §4.6).
//
// The mockup banner ("Family Constellation 30–31 January 2027") is a sample;
// production starts empty. EKAA supplies images under `public/assets/media/`.
export type EventBanner = {
  id: string;
  alt: string;
  imageLaptop: string;    // path under /public, e.g. "/assets/media/banner-fc-2000.jpg"
  imagePhone: string;     // 16:9-ish
  href?: string;          // optional destination
};

export const eventBanners: EventBanner[] = [];
