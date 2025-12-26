# Smart Tour Guide-DN 2.0 Design Guidelines

## Design Approach
**Reference-Based:** Drawing from premium travel platforms (Airbnb, Booking.com, Google Travel) with emphasis on visual storytelling and destination discovery. Korean market aesthetic with clean, modern execution.

## Typography System
**Primary Font:** Noto Sans KR (Google Fonts CDN)
- Hero Headlines: 700 weight, 3xl-5xl (text-3xl lg:text-5xl)
- Section Titles: 700 weight, 2xl-3xl (text-2xl lg:text-3xl)
- Card Titles: 600 weight, lg-xl (text-lg lg:text-xl)
- Body Text: 400 weight, base (text-base)
- Captions/Meta: 400 weight, sm (text-sm)
- Buttons: 600 weight, base (text-base)

Korean text requires +10% larger sizing vs English for optimal readability.

## Layout System
**Spacing Units:** Tailwind 4, 6, 8, 12, 16, 24 (p-4, gap-6, mt-8, py-12, etc.)
**Containers:** max-w-7xl for main content, max-w-6xl for text-heavy sections
**Grid Systems:** 
- Destination cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Featured attractions: grid-cols-1 lg:grid-cols-2
- Quick info cards: grid-cols-2 md:grid-cols-4

## Core Components

**Navigation**
- Sticky header with logo, main navigation, language toggle, search icon
- Mobile: Hamburger menu with full-screen overlay
- Include quick access: 인기 명소, 맛집, 숙박, 교통

**Hero Section**
- Full-width background image (Danang beach/cityscape)
- Height: min-h-[70vh] lg:min-h-[85vh]
- Centered content: Main headline + subtitle + CTA buttons with backdrop-blur-md backgrounds
- Search bar integration: Destination/Date/Travelers fields

**Destination Cards**
- Image-first design with 4:3 aspect ratio
- Overlay gradient for text legibility
- Star rating, review count, starting price
- Hover: subtle scale transform (scale-105)
- Rounded corners: rounded-xl

**Category Sections**
- Icon + title + description format
- Horizontal scroll on mobile for category pills
- Grid layout for category deep-dives
- Categories: 해변, 역사 유적, 쇼핑, 나이트라이프, 액티비티

**Information Cards**
- Clean white backgrounds with subtle shadows (shadow-md)
- Icon/image on left, content on right (or stacked on mobile)
- Border-l-4 accent for important tips/warnings

**Interactive Map Component**
- Full-width map section
- Side panel for location details (60/40 split on desktop)
- Custom markers for different categories
- Collapsible on mobile

**Footer**
- Multi-column: 회사 소개, 고객 지원, 파트너, SNS
- Newsletter signup
- Trust indicators: 안전한 예약, 고객 보호, 24/7 지원

## Images

**Hero Image:** Panoramic Danang coastline at golden hour (Dragon Bridge + beach). Full-width, high-resolution, 1920x1080 minimum.

**Destination Images:** 
- My Khe Beach (sunset)
- Marble Mountains (temple architecture)
- Ba Na Hills (Golden Bridge)
- Han Market (vibrant food stalls)
- Dragon Bridge (night, with fire show)
- Hoi An Ancient Town (lanterns at dusk) - day trip section

**Category Icons:** Use Heroicons (outline style) via CDN - map-pin, building-storefront, academic-cap, shopping-bag, sun

**Trust/Safety Icons:** shield-check, clock, phone for footer badges

## Interaction Patterns
- Smooth scroll behavior for anchor links
- Lazy loading for images below fold
- Skeleton loaders for dynamic content
- Toast notifications for actions (북마크 추가됨)
- Modal overlays for detailed views (불투명 backdrop)

## Responsive Breakpoints
- Mobile-first approach
- Key breakpoints: md (768px), lg (1024px), xl (1280px)
- Touch-friendly targets: min 44x44px for all interactive elements
- Horizontal padding: px-4 (mobile), px-6 (tablet), px-8 (desktop)

## Accessibility
- Korean screen reader optimization
- Semantic HTML throughout
- Focus indicators: ring-2 ring-offset-2
- Alt text for all images in Korean
- Aria labels for icon-only buttons

## Special Features
- Weather widget integration
- Currency converter (KRW/USD/VND)
- Real-time availability indicators
- Social sharing buttons
- Save/bookmark functionality with visual feedback