CREATE TABLE public.store_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK (id),
 brand_name jsonb NOT NULL, tagline jsonb NOT NULL, logo_url text NOT NULL DEFAULT '', announcement jsonb NOT NULL,
 primary_color text NOT NULL CHECK (primary_color ~ '^#[0-9a-fA-F]{6}$'), accent_color text NOT NULL CHECK (accent_color ~ '^#[0-9a-fA-F]{6}$'),
 default_lang text NOT NULL DEFAULT 'bn' CHECK (default_lang IN ('bn','en')),
 delivery_dhaka numeric(12,2) NOT NULL DEFAULT 0 CHECK (delivery_dhaka >= 0), delivery_outside numeric(12,2) NOT NULL DEFAULT 0 CHECK (delivery_outside >= 0),
 whatsapp text NOT NULL CHECK (whatsapp ~ '^[1-9][0-9]{7,14}$'), facebook text NOT NULL DEFAULT '', instagram text NOT NULL DEFAULT '', youtube text NOT NULL DEFAULT '',
 hero_video_enabled boolean NOT NULL DEFAULT false, hero_video_url text NOT NULL DEFAULT '',
 CHECK (NOT hero_video_enabled OR hero_video_url ~ '^https://')
);
CREATE TABLE public.categories (id text PRIMARY KEY, name jsonb NOT NULL, image text NOT NULL DEFAULT '');
CREATE TABLE public.products (
 id text PRIMARY KEY, name jsonb NOT NULL, description jsonb NOT NULL,
 category_id text NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
 images text[] NOT NULL DEFAULT '{}', price numeric(12,2) NOT NULL CHECK (price >= 0), compare_price numeric(12,2) NOT NULL DEFAULT 0 CHECK (compare_price >= 0),
 rating numeric(2,1) NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5), reviews integer NOT NULL DEFAULT 0 CHECK (reviews >= 0),
 variants jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(variants) = 'array'), sizes text[] NOT NULL DEFAULT '{}', featured boolean NOT NULL DEFAULT false, in_stock boolean NOT NULL DEFAULT true
);
CREATE INDEX products_category_id_idx ON public.products(category_id);
CREATE TABLE public.hero_slides (id text PRIMARY KEY, eyebrow jsonb NOT NULL, headline jsonb NOT NULL, sub jsonb NOT NULL, cta jsonb NOT NULL, cta2 jsonb NOT NULL, image text NOT NULL DEFAULT '');
CREATE TABLE public.promo_banners (id text PRIMARY KEY, headline jsonb NOT NULL, sub jsonb NOT NULL, cta jsonb NOT NULL, image text NOT NULL DEFAULT '', category_id text NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT);
CREATE INDEX promo_banners_category_id_idx ON public.promo_banners(category_id);
CREATE TABLE public.orders (
 id text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), lang text NOT NULL CHECK (lang IN ('bn','en')),
 lines jsonb NOT NULL CHECK (jsonb_typeof(lines) = 'array'), zone text NOT NULL CHECK (zone IN ('dhaka','outside')),
 delivery_fee numeric(12,2) NOT NULL CHECK (delivery_fee >= 0), subtotal numeric(12,2) NOT NULL CHECK (subtotal >= 0), total numeric(12,2) NOT NULL CHECK (total = subtotal + delivery_fee),
 customer jsonb NOT NULL, message text NOT NULL, whatsapp_url text NOT NULL
);
CREATE INDEX orders_created_at_idx ON public.orders(created_at DESC);
GRANT SELECT ON public.store_settings TO anon, authenticated;
GRANT ALL ON public.store_settings TO service_role;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public catalog read" ON public.store_settings FOR SELECT TO anon, authenticated USING (true);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public catalog read" ON public.categories FOR SELECT TO anon, authenticated USING (true);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public catalog read" ON public.products FOR SELECT TO anon, authenticated USING (true);
GRANT SELECT ON public.hero_slides TO anon, authenticated;
GRANT ALL ON public.hero_slides TO service_role;
ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public catalog read" ON public.hero_slides FOR SELECT TO anon, authenticated USING (true);
GRANT SELECT ON public.promo_banners TO anon, authenticated;
GRANT ALL ON public.promo_banners TO service_role;
ALTER TABLE public.promo_banners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public catalog read" ON public.promo_banners FOR SELECT TO anon, authenticated USING (true);
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.orders IS 'Private order records. No client access until authenticated admin and validated checkout are implemented.';
INSERT INTO public.store_settings (id, brand_name, tagline, logo_url, announcement, primary_color, accent_color, default_lang, delivery_dhaka, delivery_outside, whatsapp, facebook, instagram, youtube, hero_video_enabled, hero_video_url) VALUES (true, '{"bn":"Bankok Mart","en":"Bankok Mart"}', '{"bn":"বিউটি • স্কিনকেয়ার • ফ্যাশন","en":"Beauty • Skincare • Fashion"}', '', '{"bn":"সারা দেশে ডেলিভারি  |  সহজ রিটার্ন  |  ১০০% অথেনটিক পণ্য","en":"Nationwide delivery  |  Easy returns  |  100% authentic products"}', '#d6477a', '#2b2228', 'bn', 70, 130, '8801731877814', 'https://facebook.com', 'https://instagram.com', 'https://youtube.com', false, '');
INSERT INTO public.categories (id, name, image) VALUES ('bags', '{"bn":"ব্যাগ ও হ্যান্ডব্যাগ","en":"Bags & Handbags"}', '/__l5e/assets-v1/c8b8a423-7ee3-4712-89c3-cc6e7ea2a3b9/p-bag.jpg');
INSERT INTO public.categories (id, name, image) VALUES ('makeup', '{"bn":"মেকআপ ও কসমেটিকস","en":"Makeup & Cosmetics"}', '/__l5e/assets-v1/ae922979-f83e-46a0-814e-30aca6a3b74d/p-lipstick.jpg');
INSERT INTO public.categories (id, name, image) VALUES ('skincare', '{"bn":"স্কিনকেয়ার ও ময়েশ্চারাইজার","en":"Skincare & Moisturizers"}', '/__l5e/assets-v1/85c50568-b9e9-4658-8758-fc8d4e36b581/p-moisturizer.jpg');
INSERT INTO public.categories (id, name, image) VALUES ('masks', '{"bn":"ফেস মাস্ক","en":"Face Masks"}', '/__l5e/assets-v1/54aa9256-6b31-4e39-a05c-4edb386bfc60/p-mask.jpg');
INSERT INTO public.categories (id, name, image) VALUES ('hair', '{"bn":"হেয়ার কেয়ার","en":"Hair Care"}', '/__l5e/assets-v1/8855e174-615a-4b37-8c33-73e3b324e509/p-curler.jpg');
INSERT INTO public.categories (id, name, image) VALUES ('jewelry', '{"bn":"জুয়েলারি","en":"Jewelry"}', '/__l5e/assets-v1/9c717f37-6ae9-4fcd-bc3c-6778dd625473/p-necklace.jpg');
INSERT INTO public.categories (id, name, image) VALUES ('sunglasses', '{"bn":"সানগ্লাস","en":"Sunglasses"}', '/__l5e/assets-v1/87884365-4183-46ee-80df-2266a28924b1/p-sunglasses.jpg');
INSERT INTO public.categories (id, name, image) VALUES ('fashion', '{"bn":"ফ্যাশন","en":"Fashion"}', '/__l5e/assets-v1/f2cd30fe-9ce2-4da2-af1b-8e19d56f08b2/p-scarf.jpg');
INSERT INTO public.products (id, name, description, category_id, images, price, compare_price, rating, reviews, variants, sizes, featured, in_stock) VALUES ('p-lipstick', '{"bn":"ভেলভেট ম্যাট লিপস্টিক","en":"Velvet Matte Lipstick"}', '{"bn":"দীর্ঘস্থায়ী ম্যাট ফিনিশ, এক টানেই গাঢ় রং। ঠোঁট শুষ্ক করে না।","en":"Long-wearing matte finish with rich colour in one swipe. Never drying."}', 'makeup', ARRAY['/__l5e/assets-v1/ae922979-f83e-46a0-814e-30aca6a3b74d/p-lipstick.jpg']::text[], 1299, 1599, 4.7, 621, '[{"id":"v-ruby","name":"Ruby Red","hex":"#b0122b"},{"id":"v-nude","name":"Rose Nude","hex":"#c98a80"},{"id":"v-berry","name":"Berry Wine","hex":"#6d1f3a"},{"id":"v-coral","name":"Coral Crush","hex":"#f0705a"}]', ARRAY[]::text[], true, true);
INSERT INTO public.products (id, name, description, category_id, images, price, compare_price, rating, reviews, variants, sizes, featured, in_stock) VALUES ('p-moisturizer', '{"bn":"হাইড্রা বুস্ট ময়েশ্চারাইজার","en":"Hydra Boost Moisturizer"}', '{"bn":"হালকা জেল-ক্রিম যা ত্বককে সারাদিন আর্দ্র ও কোমল রাখে।","en":"A light gel-cream that keeps skin hydrated and soft all day."}', 'skincare', ARRAY['/__l5e/assets-v1/85c50568-b9e9-4658-8758-fc8d4e36b581/p-moisturizer.jpg']::text[], 2550, 2999, 4.9, 856, '[]', ARRAY['50ml', '100ml']::text[], true, true);
INSERT INTO public.products (id, name, description, category_id, images, price, compare_price, rating, reviews, variants, sizes, featured, in_stock) VALUES ('p-mask', '{"bn":"টি ট্রি শিট মাস্ক","en":"Tea Tree Sheet Mask"}', '{"bn":"ক্লান্ত ত্বককে শান্ত ও সতেজ করে। সপ্তাহে ২–৩ বার ব্যবহার করুন।","en":"Calms and refreshes tired skin. Use two to three times a week."}', 'masks', ARRAY['/__l5e/assets-v1/54aa9256-6b31-4e39-a05c-4edb386bfc60/p-mask.jpg']::text[], 399, 530, 4.8, 742, '[{"id":"v-teatree","name":"Tea Tree","hex":"#7fb77e"},{"id":"v-rose","name":"Rose","hex":"#f2a7b8"},{"id":"v-honey","name":"Honey","hex":"#e3a93c"}]', ARRAY[]::text[], true, true);
INSERT INTO public.products (id, name, description, category_id, images, price, compare_price, rating, reviews, variants, sizes, featured, in_stock) VALUES ('p-curler', '{"bn":"সিরামিক কার্লিং আয়রন","en":"Ceramic Curling Iron"}', '{"bn":"দ্রুত গরম হয়, চুলের ক্ষতি কম। ঘরেই স্যালনের মতো কার্ল।","en":"Heats fast and is gentle on hair. Salon curls at home."}', 'hair', ARRAY['/__l5e/assets-v1/8855e174-615a-4b37-8c33-73e3b324e509/p-curler.jpg']::text[], 1999, 2549, 4.8, 423, '[{"id":"v-blush","name":"Blush Pink","hex":"#f3b6c6"},{"id":"v-black","name":"Matte Black","hex":"#1f1f1f"}]', ARRAY['25mm', '32mm']::text[], true, true);
INSERT INTO public.products (id, name, description, category_id, images, price, compare_price, rating, reviews, variants, sizes, featured, in_stock) VALUES ('p-bag', '{"bn":"এলিগ্যান্ট শোল্ডার ব্যাগ","en":"Elegant Shoulder Bag"}', '{"bn":"প্রিমিয়াম ফিনিশের শোল্ডার ব্যাগ, প্রতিদিনের ও অনুষ্ঠানের জন্য মানানসই।","en":"A premium-finish shoulder bag for everyday and occasions."}', 'bags', ARRAY['/__l5e/assets-v1/c8b8a423-7ee3-4712-89c3-cc6e7ea2a3b9/p-bag.jpg']::text[], 2399, 2999, 4.8, 1204, '[{"id":"v-ivory","name":"Ivory","hex":"#efe6d8"},{"id":"v-pink","name":"Blush","hex":"#eab4c0"},{"id":"v-noir","name":"Black","hex":"#1c1b1d"}]', ARRAY[]::text[], true, true);
INSERT INTO public.products (id, name, description, category_id, images, price, compare_price, rating, reviews, variants, sizes, featured, in_stock) VALUES ('p-necklace', '{"bn":"পার্ল হার্ট নেকলেস","en":"Pearl Heart Necklace"}', '{"bn":"সূক্ষ্ম চেইনে হার্ট পেন্ডেন্ট ও মুক্তা। উপহারের জন্য আদর্শ।","en":"A delicate chain with a heart pendant and pearls. Perfect for gifting."}', 'jewelry', ARRAY['/__l5e/assets-v1/9c717f37-6ae9-4fcd-bc3c-6778dd625473/p-necklace.jpg']::text[], 899, 1200, 4.6, 318, '[{"id":"v-gold","name":"Gold","hex":"#d4af37"},{"id":"v-rosegold","name":"Rose Gold","hex":"#d9a08f"},{"id":"v-silver","name":"Silver","hex":"#c4c7cc"}]', ARRAY[]::text[], false, true);
INSERT INTO public.products (id, name, description, category_id, images, price, compare_price, rating, reviews, variants, sizes, featured, in_stock) VALUES ('p-sunglasses', '{"bn":"ক্যাট-আই সানগ্লাস","en":"Cat-Eye Sunglasses"}', '{"bn":"UV সুরক্ষাসহ হালকা ফ্রেম। যেকোনো লুকে স্টাইল যোগ করে।","en":"A lightweight frame with UV protection that lifts any look."}', 'sunglasses', ARRAY['/__l5e/assets-v1/87884365-4183-46ee-80df-2266a28924b1/p-sunglasses.jpg']::text[], 750, 999, 4.5, 267, '[{"id":"v-jet","name":"Jet Black","hex":"#111111"},{"id":"v-tortoise","name":"Tortoise","hex":"#7a4a25"},{"id":"v-rosetint","name":"Rose Tint","hex":"#e79bb0"}]', ARRAY[]::text[], false, true);
INSERT INTO public.products (id, name, description, category_id, images, price, compare_price, rating, reviews, variants, sizes, featured, in_stock) VALUES ('p-scarf', '{"bn":"ফ্লোরাল শিফন স্কার্ফ","en":"Floral Chiffon Scarf"}', '{"bn":"নরম শিফনে ফুলেল প্রিন্ট। হালকা, আরামদায়ক ও মার্জিত।","en":"Soft chiffon with a floral print. Light, comfortable and graceful."}', 'fashion', ARRAY['/__l5e/assets-v1/f2cd30fe-9ce2-4da2-af1b-8e19d56f08b2/p-scarf.jpg']::text[], 650, 850, 4.6, 189, '[{"id":"v-rosecream","name":"Rose Cream","hex":"#f1c6cf"},{"id":"v-lilac","name":"Lilac","hex":"#c7b3e0"}]', ARRAY[]::text[], false, false);
INSERT INTO public.hero_slides (id, eyebrow, headline, sub, cta, cta2, image) VALUES ('h-1', '{"bn":"Bankok Mart-এ স্বাগতম","en":"Welcome to Bankok Mart"}', '{"bn":"সুন্দর দেখান, দারুণ অনুভব করুন","en":"Look Beautiful, Feel Amazing"}', '{"bn":"আপনার প্রতিদিনের বিউটি ও ফ্যাশন","en":"Beauty and fashion for every you"}', '{"bn":"এখনই শপ করুন","en":"Shop Now"}', '{"bn":"অফার দেখুন","en":"View Offers"}', '/__l5e/assets-v1/6d72350f-ff77-4e71-b154-7ffe90faa199/hero-1.jpg');
INSERT INTO public.hero_slides (id, eyebrow, headline, sub, cta, cta2, image) VALUES ('h-2', '{"bn":"নতুন কালেকশন","en":"New Collection"}', '{"bn":"ত্বকের যত্নে সেরা বাছাই","en":"Skincare Picks You Will Love"}', '{"bn":"ময়েশ্চারাইজার, মাস্ক ও আরও অনেক কিছু","en":"Moisturizers, masks and much more"}', '{"bn":"এখনই শপ করুন","en":"Shop Now"}', '{"bn":"অফার দেখুন","en":"View Offers"}', '/__l5e/assets-v1/13af7679-de15-462b-9d75-397c6c4081fa/hero-2.jpg');
INSERT INTO public.promo_banners (id, headline, sub, cta, image, category_id) VALUES ('pr-1', '{"bn":"বিউটি এসেনশিয়ালে ছাড়","en":"Deals on Beauty Essentials"}', '{"bn":"মেকআপ ও কসমেটিকস","en":"Makeup & cosmetics"}', '{"bn":"বিউটি শপ করুন","en":"Shop Beauty"}', '/__l5e/assets-v1/7592afc2-d435-4c48-a2d6-85255f78834b/promo-1.jpg', 'makeup');
INSERT INTO public.promo_banners (id, headline, sub, cta, image, category_id) VALUES ('pr-2', '{"bn":"শিক স্টাইল, বড় হাসি","en":"Chic Styles, Bigger Smiles"}', '{"bn":"ব্যাগ ও হ্যান্ডব্যাগ","en":"Bags & handbags"}', '{"bn":"ব্যাগ শপ করুন","en":"Shop Bags"}', '/__l5e/assets-v1/db39d356-355d-4899-8c9b-8ab96c0baa3c/promo-2.jpg', 'bags');
