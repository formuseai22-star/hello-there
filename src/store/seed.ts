import hero1 from "@/assets/hero-1.jpg.asset.json";
import hero2 from "@/assets/hero-2.jpg.asset.json";
import promo1 from "@/assets/promo-1.jpg.asset.json";
import promo2 from "@/assets/promo-2.jpg.asset.json";
import bag from "@/assets/p-bag.jpg.asset.json";
import curler from "@/assets/p-curler.jpg.asset.json";
import lipstick from "@/assets/p-lipstick.jpg.asset.json";
import mask from "@/assets/p-mask.jpg.asset.json";
import moisturizer from "@/assets/p-moisturizer.jpg.asset.json";
import necklace from "@/assets/p-necklace.jpg.asset.json";
import scarf from "@/assets/p-scarf.jpg.asset.json";
import sunglasses from "@/assets/p-sunglasses.jpg.asset.json";

import type { StoreData } from "./types";

/** Prototype-only passcode for the admin panel. Not real security. */
export const ADMIN_PASSCODE = "1234";

export const seedData: StoreData = {
  settings: {
    brandName: { bn: "Bankok Mart", en: "Bankok Mart" },
    tagline: { bn: "বিউটি • স্কিনকেয়ার • ফ্যাশন", en: "Beauty • Skincare • Fashion" },
    logoUrl: "",
    announcement: {
      bn: "সারা দেশে ডেলিভারি  |  সহজ রিটার্ন  |  ১০০% অথেনটিক পণ্য",
      en: "Nationwide delivery  |  Easy returns  |  100% authentic products",
    },
    primaryColor: "#d6477a",
    accentColor: "#2b2228",
    defaultLang: "bn",
    deliveryDhaka: 70,
    deliveryOutside: 130,
    whatsapp: "8801731877814",
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    heroVideoEnabled: false,
    heroVideoUrl: "",
  },
  categories: [
    { id: "bags", name: { bn: "ব্যাগ ও হ্যান্ডব্যাগ", en: "Bags & Handbags" }, image: bag.url },
    { id: "makeup", name: { bn: "মেকআপ ও কসমেটিকস", en: "Makeup & Cosmetics" }, image: lipstick.url },
    { id: "skincare", name: { bn: "স্কিনকেয়ার ও ময়েশ্চারাইজার", en: "Skincare & Moisturizers" }, image: moisturizer.url },
    { id: "masks", name: { bn: "ফেস মাস্ক", en: "Face Masks" }, image: mask.url },
    { id: "hair", name: { bn: "হেয়ার কেয়ার", en: "Hair Care" }, image: curler.url },
    { id: "jewelry", name: { bn: "জুয়েলারি", en: "Jewelry" }, image: necklace.url },
    { id: "sunglasses", name: { bn: "সানগ্লাস", en: "Sunglasses" }, image: sunglasses.url },
    { id: "fashion", name: { bn: "ফ্যাশন", en: "Fashion" }, image: scarf.url },
  ],
  products: [
    {
      id: "p-lipstick",
      name: { bn: "ভেলভেট ম্যাট লিপস্টিক", en: "Velvet Matte Lipstick" },
      description: {
        bn: "দীর্ঘস্থায়ী ম্যাট ফিনিশ, এক টানেই গাঢ় রং। ঠোঁট শুষ্ক করে না।",
        en: "Long-wearing matte finish with rich colour in one swipe. Never drying.",
      },
      categoryId: "makeup",
      images: [lipstick.url],
      price: 1299,
      comparePrice: 1599,
      rating: 4.7,
      reviews: 621,
      variants: [
        { id: "v-ruby", name: "Ruby Red", hex: "#b0122b" },
        { id: "v-nude", name: "Rose Nude", hex: "#c98a80" },
        { id: "v-berry", name: "Berry Wine", hex: "#6d1f3a" },
        { id: "v-coral", name: "Coral Crush", hex: "#f0705a" },
      ],
      sizes: [],
      featured: true,
      inStock: true,
    },
    {
      id: "p-moisturizer",
      name: { bn: "হাইড্রা বুস্ট ময়েশ্চারাইজার", en: "Hydra Boost Moisturizer" },
      description: {
        bn: "হালকা জেল-ক্রিম যা ত্বককে সারাদিন আর্দ্র ও কোমল রাখে।",
        en: "A light gel-cream that keeps skin hydrated and soft all day.",
      },
      categoryId: "skincare",
      images: [moisturizer.url],
      price: 2550,
      comparePrice: 2999,
      rating: 4.9,
      reviews: 856,
      variants: [],
      sizes: ["50ml", "100ml"],
      featured: true,
      inStock: true,
    },
    {
      id: "p-mask",
      name: { bn: "টি ট্রি শিট মাস্ক", en: "Tea Tree Sheet Mask" },
      description: {
        bn: "ক্লান্ত ত্বককে শান্ত ও সতেজ করে। সপ্তাহে ২–৩ বার ব্যবহার করুন।",
        en: "Calms and refreshes tired skin. Use two to three times a week.",
      },
      categoryId: "masks",
      images: [mask.url],
      price: 399,
      comparePrice: 530,
      rating: 4.8,
      reviews: 742,
      variants: [
        { id: "v-teatree", name: "Tea Tree", hex: "#7fb77e" },
        { id: "v-rose", name: "Rose", hex: "#f2a7b8" },
        { id: "v-honey", name: "Honey", hex: "#e3a93c" },
      ],
      sizes: [],
      featured: true,
      inStock: true,
    },
    {
      id: "p-curler",
      name: { bn: "সিরামিক কার্লিং আয়রন", en: "Ceramic Curling Iron" },
      description: {
        bn: "দ্রুত গরম হয়, চুলের ক্ষতি কম। ঘরেই স্যালনের মতো কার্ল।",
        en: "Heats fast and is gentle on hair. Salon curls at home.",
      },
      categoryId: "hair",
      images: [curler.url],
      price: 1999,
      comparePrice: 2549,
      rating: 4.8,
      reviews: 423,
      variants: [
        { id: "v-blush", name: "Blush Pink", hex: "#f3b6c6" },
        { id: "v-black", name: "Matte Black", hex: "#1f1f1f" },
      ],
      sizes: ["25mm", "32mm"],
      featured: true,
      inStock: true,
    },
    {
      id: "p-bag",
      name: { bn: "এলিগ্যান্ট শোল্ডার ব্যাগ", en: "Elegant Shoulder Bag" },
      description: {
        bn: "প্রিমিয়াম ফিনিশের শোল্ডার ব্যাগ, প্রতিদিনের ও অনুষ্ঠানের জন্য মানানসই।",
        en: "A premium-finish shoulder bag for everyday and occasions.",
      },
      categoryId: "bags",
      images: [bag.url],
      price: 2399,
      comparePrice: 2999,
      rating: 4.8,
      reviews: 1204,
      variants: [
        { id: "v-ivory", name: "Ivory", hex: "#efe6d8" },
        { id: "v-pink", name: "Blush", hex: "#eab4c0" },
        { id: "v-noir", name: "Black", hex: "#1c1b1d" },
      ],
      sizes: [],
      featured: true,
      inStock: true,
    },
    {
      id: "p-necklace",
      name: { bn: "পার্ল হার্ট নেকলেস", en: "Pearl Heart Necklace" },
      description: {
        bn: "সূক্ষ্ম চেইনে হার্ট পেন্ডেন্ট ও মুক্তা। উপহারের জন্য আদর্শ।",
        en: "A delicate chain with a heart pendant and pearls. Perfect for gifting.",
      },
      categoryId: "jewelry",
      images: [necklace.url],
      price: 899,
      comparePrice: 1200,
      rating: 4.6,
      reviews: 318,
      variants: [
        { id: "v-gold", name: "Gold", hex: "#d4af37" },
        { id: "v-rosegold", name: "Rose Gold", hex: "#d9a08f" },
        { id: "v-silver", name: "Silver", hex: "#c4c7cc" },
      ],
      sizes: [],
      featured: false,
      inStock: true,
    },
    {
      id: "p-sunglasses",
      name: { bn: "ক্যাট-আই সানগ্লাস", en: "Cat-Eye Sunglasses" },
      description: {
        bn: "UV সুরক্ষাসহ হালকা ফ্রেম। যেকোনো লুকে স্টাইল যোগ করে।",
        en: "A lightweight frame with UV protection that lifts any look.",
      },
      categoryId: "sunglasses",
      images: [sunglasses.url],
      price: 750,
      comparePrice: 999,
      rating: 4.5,
      reviews: 267,
      variants: [
        { id: "v-jet", name: "Jet Black", hex: "#111111" },
        { id: "v-tortoise", name: "Tortoise", hex: "#7a4a25" },
        { id: "v-rosetint", name: "Rose Tint", hex: "#e79bb0" },
      ],
      sizes: [],
      featured: false,
      inStock: true,
    },
    {
      id: "p-scarf",
      name: { bn: "ফ্লোরাল শিফন স্কার্ফ", en: "Floral Chiffon Scarf" },
      description: {
        bn: "নরম শিফনে ফুলেল প্রিন্ট। হালকা, আরামদায়ক ও মার্জিত।",
        en: "Soft chiffon with a floral print. Light, comfortable and graceful.",
      },
      categoryId: "fashion",
      images: [scarf.url],
      price: 650,
      comparePrice: 850,
      rating: 4.6,
      reviews: 189,
      variants: [
        { id: "v-rosecream", name: "Rose Cream", hex: "#f1c6cf" },
        { id: "v-lilac", name: "Lilac", hex: "#c7b3e0" },
      ],
      sizes: [],
      featured: false,
      inStock: false,
    },
  ],
  heroSlides: [
    {
      id: "h-1",
      eyebrow: { bn: "Bankok Mart-এ স্বাগতম", en: "Welcome to Bankok Mart" },
      headline: { bn: "সুন্দর দেখান, দারুণ অনুভব করুন", en: "Look Beautiful, Feel Amazing" },
      sub: { bn: "আপনার প্রতিদিনের বিউটি ও ফ্যাশন", en: "Beauty and fashion for every you" },
      cta: { bn: "এখনই শপ করুন", en: "Shop Now" },
      cta2: { bn: "অফার দেখুন", en: "View Offers" },
      image: hero1.url,
    },
    {
      id: "h-2",
      eyebrow: { bn: "নতুন কালেকশন", en: "New Collection" },
      headline: { bn: "ত্বকের যত্নে সেরা বাছাই", en: "Skincare Picks You Will Love" },
      sub: { bn: "ময়েশ্চারাইজার, মাস্ক ও আরও অনেক কিছু", en: "Moisturizers, masks and much more" },
      cta: { bn: "এখনই শপ করুন", en: "Shop Now" },
      cta2: { bn: "অফার দেখুন", en: "View Offers" },
      image: hero2.url,
    },
  ],
  promos: [
    {
      id: "pr-1",
      headline: { bn: "বিউটি এসেনশিয়ালে ছাড়", en: "Deals on Beauty Essentials" },
      sub: { bn: "মেকআপ ও কসমেটিকস", en: "Makeup & cosmetics" },
      cta: { bn: "বিউটি শপ করুন", en: "Shop Beauty" },
      image: promo1.url,
      categoryId: "makeup",
    },
    {
      id: "pr-2",
      headline: { bn: "শিক স্টাইল, বড় হাসি", en: "Chic Styles, Bigger Smiles" },
      sub: { bn: "ব্যাগ ও হ্যান্ডব্যাগ", en: "Bags & handbags" },
      cta: { bn: "ব্যাগ শপ করুন", en: "Shop Bags" },
      image: promo2.url,
      categoryId: "bags",
    },
  ],
  orders: [],
};
