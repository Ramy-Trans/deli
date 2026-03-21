import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18nManager } from "react-native";

export type LangCode = "en" | "ar" | "fr" | "de";

export interface Translation {
  home: string; menu: string; cart: string; orders: string; profile: string;
  account: string; preferences: string; support: string;
  personalInformation: string; savedAddresses: string; favorites: string;
  orderHistory: string; paymentMethods: string; promoCodes: string;
  darkMode: string; language: string; notifications: string;
  helpCenter: string; contactUs: string; aboutSeaGull: string;
  signOut: string; signInRegister: string; deleteAccount: string;
  loyaltyPoints: string; worth: string;
  bestSellers: string; allCategories: string; viewAll: string;
  addToCart: string; orderNow: string; addedToCart: string;
  myCart: string; emptyCart: string; browseMenu: string; checkout: string;
  subtotal: string; deliveryFee: string; total: string; placeOrder: string;
  myOrders: string; noOrders: string; trackOrder: string; orderDetails: string;
  myFavorites: string; noFavorites: string;
  selectLanguage: string; languageUpdated: string; restartRequired: string;
  deleteAccountTitle: string; deleteAccountMsg: string; deleteAccountConfirm: string;
  cancel: string; confirm: string; save: string; back: string; loading: string;
  searchMenu: string; searchPlaceholder: string;
  today: string; thisWeek: string; all: string;
  pending: string; confirmed: string; preparing: string; onTheWay: string; delivered: string; cancelled: string;
  address: string; notes: string; optional: string;
  version: string;
  exploreMenu: string;
  limitedOffer: string; featured: string; clearAll: string;
  orderSummary: string; serviceFee: string; taxLabel: string;
  proceedToCheckout: string; ourMenu: string;
  signInToSeeOrders: string; signIn: string; keepTrack: string;
  applyPromo: string; specialInstructions: string;
  reorder: string; track: string; moreItems: string;
  paymentPending: string; paymentConfirmed: string;
  readyForPickup: string; deliveryFailed: string; refundPending: string;
  orderPlaced: string; accepted: string; packed: string;
  waitingRider: string; riderAssigned: string; pickedUp: string;
  nearCustomer: string; arrived: string; completed: string; refunded: string;
}

const translations: Record<LangCode, Translation> = {
  en: {
    home: "Home", menu: "Menu", cart: "Cart", orders: "Orders", profile: "Profile",
    account: "ACCOUNT", preferences: "PREFERENCES", support: "SUPPORT",
    personalInformation: "Personal Information", savedAddresses: "Saved Addresses",
    favorites: "Favorites", orderHistory: "Order History", paymentMethods: "Payment Methods",
    promoCodes: "Promo Codes", darkMode: "Dark Mode", language: "Language",
    notifications: "Notifications", helpCenter: "Help Center", contactUs: "Contact Us",
    aboutSeaGull: "About Sea Gull", signOut: "Sign Out", signInRegister: "Sign In / Register",
    deleteAccount: "Delete Account", loyaltyPoints: "Loyalty Points", worth: "Worth EGP",
    bestSellers: "Best Sellers", allCategories: "All Categories", viewAll: "View All",
    addToCart: "Add to Cart", orderNow: "Order Now", addedToCart: "Added to cart",
    myCart: "My Cart", emptyCart: "Your cart is empty", browseMenu: "Browse Menu",
    checkout: "Checkout", subtotal: "Subtotal", deliveryFee: "Delivery Fee",
    total: "Total", placeOrder: "Place Order",
    myOrders: "My Orders", noOrders: "No orders yet", trackOrder: "Track Order",
    orderDetails: "Order Details", myFavorites: "My Favorites", noFavorites: "No favorites yet",
    selectLanguage: "Select your preferred language. All 4 languages are now supported.",
    languageUpdated: "Language Updated", restartRequired: "Please restart the app to apply changes.",
    deleteAccountTitle: "Delete Account", deleteAccountMsg: "This will permanently delete your account and all your data. This action cannot be undone.",
    deleteAccountConfirm: "Yes, Delete", cancel: "Cancel", confirm: "Confirm",
    save: "Save", back: "Back", loading: "Loading...",
    searchMenu: "Search Menu", searchPlaceholder: "Search dishes, categories…",
    today: "Today", thisWeek: "This Week", all: "All",
    pending: "Pending", confirmed: "Confirmed", preparing: "Preparing",
    onTheWay: "On the Way", delivered: "Delivered", cancelled: "Cancelled",
    address: "Address", notes: "Notes", optional: "Optional",
    version: "Sea Gull Restaurants v1.0",
    exploreMenu: "Explore our seafood menu and add your favorites",
    limitedOffer: "LIMITED OFFER", featured: "Featured", clearAll: "Clear all",
    orderSummary: "Order Summary", serviceFee: "Service fee", taxLabel: "Tax (14%)",
    proceedToCheckout: "Proceed to Checkout", ourMenu: "Our Menu",
    signInToSeeOrders: "Sign in to see your orders", signIn: "Sign In",
    keepTrack: "Keep track of your orders and deliveries",
    applyPromo: "Apply coupon / promo code",
    specialInstructions: "Special instructions (optional)...",
    reorder: "Reorder", track: "Track", moreItems: "more items",
    paymentPending: "Payment Pending", paymentConfirmed: "Payment Confirmed",
    readyForPickup: "Ready for Pickup", deliveryFailed: "Delivery Failed",
    refundPending: "Refund Pending", orderPlaced: "Order Placed",
    accepted: "Accepted", packed: "Packed", waitingRider: "Waiting for Rider",
    riderAssigned: "Rider Assigned", pickedUp: "Picked Up",
    nearCustomer: "Almost There", arrived: "Arrived",
    completed: "Completed", refunded: "Refunded",
  },
  ar: {
    home: "الرئيسية", menu: "القائمة", cart: "السلة", orders: "الطلبات", profile: "الملف",
    account: "الحساب", preferences: "التفضيلات", support: "الدعم",
    personalInformation: "المعلومات الشخصية", savedAddresses: "العناوين المحفوظة",
    favorites: "المفضلة", orderHistory: "سجل الطلبات", paymentMethods: "طرق الدفع",
    promoCodes: "كوبونات الخصم", darkMode: "الوضع الليلي", language: "اللغة",
    notifications: "الإشعارات", helpCenter: "مركز المساعدة", contactUs: "اتصل بنا",
    aboutSeaGull: "عن سي جال", signOut: "تسجيل الخروج", signInRegister: "تسجيل الدخول / التسجيل",
    deleteAccount: "حذف الحساب", loyaltyPoints: "نقاط الولاء", worth: "تساوي جنيه",
    bestSellers: "الأكثر مبيعاً", allCategories: "كل الأصناف", viewAll: "عرض الكل",
    addToCart: "أضف للسلة", orderNow: "اطلب الآن", addedToCart: "تمت الإضافة للسلة",
    myCart: "سلتي", emptyCart: "سلتك فارغة", browseMenu: "تصفح القائمة",
    checkout: "إتمام الطلب", subtotal: "المجموع الجزئي", deliveryFee: "رسوم التوصيل",
    total: "الإجمالي", placeOrder: "تأكيد الطلب",
    myOrders: "طلباتي", noOrders: "لا توجد طلبات بعد", trackOrder: "تتبع الطلب",
    orderDetails: "تفاصيل الطلب", myFavorites: "مفضلتي", noFavorites: "لا توجد مفضلات بعد",
    selectLanguage: "اختر لغتك المفضلة. جميع اللغات الأربعة مدعومة الآن.",
    languageUpdated: "تم تحديث اللغة", restartRequired: "الرجاء إعادة تشغيل التطبيق لتطبيق التغييرات.",
    deleteAccountTitle: "حذف الحساب", deleteAccountMsg: "سيؤدي هذا إلى حذف حسابك وجميع بياناتك نهائياً. لا يمكن التراجع عن هذا الإجراء.",
    deleteAccountConfirm: "نعم، احذف", cancel: "إلغاء", confirm: "تأكيد",
    save: "حفظ", back: "رجوع", loading: "جاري التحميل...",
    searchMenu: "بحث في القائمة", searchPlaceholder: "ابحث عن أطباق، أصناف...",
    today: "اليوم", thisWeek: "هذا الأسبوع", all: "الكل",
    pending: "قيد الانتظار", confirmed: "مؤكد", preparing: "قيد التحضير",
    onTheWay: "في الطريق", delivered: "تم التسليم", cancelled: "ملغي",
    address: "العنوان", notes: "ملاحظات", optional: "اختياري",
    version: "مطاعم سي جال v1.0",
    exploreMenu: "استكشف قائمتنا البحرية وأضف المفضلات",
    limitedOffer: "عرض محدود", featured: "مميزة", clearAll: "حذف الكل",
    orderSummary: "ملخص الطلب", serviceFee: "رسوم الخدمة", taxLabel: "ضريبة (14%)",
    proceedToCheckout: "إتمام الدفع", ourMenu: "قائمتنا",
    signInToSeeOrders: "سجّل دخولك لرؤية طلباتك", signIn: "تسجيل الدخول",
    keepTrack: "تابع طلباتك وعمليات التوصيل",
    applyPromo: "تطبيق كوبون / كود خصم",
    specialInstructions: "تعليمات خاصة (اختياري)...",
    reorder: "إعادة الطلب", track: "تتبع", moreItems: "عنصر آخر",
    paymentPending: "في انتظار الدفع", paymentConfirmed: "تم تأكيد الدفع",
    readyForPickup: "جاهز للاستلام", deliveryFailed: "فشل التوصيل",
    refundPending: "في انتظار الاسترداد", orderPlaced: "تم تقديم الطلب",
    accepted: "مقبول", packed: "تم التعبئة", waitingRider: "في انتظار المندوب",
    riderAssigned: "تم تعيين المندوب", pickedUp: "تم الاستلام",
    nearCustomer: "على وشك الوصول", arrived: "وصل",
    completed: "مكتمل", refunded: "تم الاسترداد",
  },
  fr: {
    home: "Accueil", menu: "Menu", cart: "Panier", orders: "Commandes", profile: "Profil",
    account: "COMPTE", preferences: "PRÉFÉRENCES", support: "SUPPORT",
    personalInformation: "Informations personnelles", savedAddresses: "Adresses enregistrées",
    favorites: "Favoris", orderHistory: "Historique des commandes", paymentMethods: "Modes de paiement",
    promoCodes: "Codes promo", darkMode: "Mode sombre", language: "Langue",
    notifications: "Notifications", helpCenter: "Centre d'aide", contactUs: "Nous contacter",
    aboutSeaGull: "À propos de Sea Gull", signOut: "Déconnexion", signInRegister: "Se connecter / S'inscrire",
    deleteAccount: "Supprimer le compte", loyaltyPoints: "Points de fidélité", worth: "Valeur EGP",
    bestSellers: "Meilleures ventes", allCategories: "Toutes les catégories", viewAll: "Voir tout",
    addToCart: "Ajouter au panier", orderNow: "Commander maintenant", addedToCart: "Ajouté au panier",
    myCart: "Mon panier", emptyCart: "Votre panier est vide", browseMenu: "Parcourir le menu",
    checkout: "Passer commande", subtotal: "Sous-total", deliveryFee: "Frais de livraison",
    total: "Total", placeOrder: "Confirmer la commande",
    myOrders: "Mes commandes", noOrders: "Aucune commande pour l'instant", trackOrder: "Suivre la commande",
    orderDetails: "Détails de la commande", myFavorites: "Mes favoris", noFavorites: "Aucun favori pour l'instant",
    selectLanguage: "Sélectionnez votre langue préférée. Les 4 langues sont maintenant disponibles.",
    languageUpdated: "Langue mise à jour", restartRequired: "Veuillez redémarrer l'application pour appliquer les changements.",
    deleteAccountTitle: "Supprimer le compte", deleteAccountMsg: "Cela supprimera définitivement votre compte et toutes vos données. Cette action est irréversible.",
    deleteAccountConfirm: "Oui, supprimer", cancel: "Annuler", confirm: "Confirmer",
    save: "Enregistrer", back: "Retour", loading: "Chargement...",
    searchMenu: "Rechercher dans le menu", searchPlaceholder: "Rechercher des plats, catégories…",
    today: "Aujourd'hui", thisWeek: "Cette semaine", all: "Tout",
    pending: "En attente", confirmed: "Confirmé", preparing: "En préparation",
    onTheWay: "En route", delivered: "Livré", cancelled: "Annulé",
    address: "Adresse", notes: "Notes", optional: "Optionnel",
    version: "Sea Gull Restaurants v1.0",
    exploreMenu: "Explorez notre menu et ajoutez vos favoris",
    limitedOffer: "OFFRE LIMITÉE", featured: "À la une", clearAll: "Tout effacer",
    orderSummary: "Récapitulatif de commande", serviceFee: "Frais de service", taxLabel: "TVA (14%)",
    proceedToCheckout: "Passer à la caisse", ourMenu: "Notre Menu",
    signInToSeeOrders: "Connectez-vous pour voir vos commandes", signIn: "Se connecter",
    keepTrack: "Suivez vos commandes et vos livraisons",
    applyPromo: "Appliquer un coupon / code promo",
    specialInstructions: "Instructions spéciales (optionnel)...",
    reorder: "Recommander", track: "Suivre", moreItems: "autres articles",
    paymentPending: "Paiement en attente", paymentConfirmed: "Paiement confirmé",
    readyForPickup: "Prêt pour le retrait", deliveryFailed: "Échec de livraison",
    refundPending: "Remboursement en attente", orderPlaced: "Commande passée",
    accepted: "Accepté", packed: "Emballé", waitingRider: "En attente du livreur",
    riderAssigned: "Livreur assigné", pickedUp: "Récupéré",
    nearCustomer: "Presque là", arrived: "Arrivé",
    completed: "Terminé", refunded: "Remboursé",
  },
  de: {
    home: "Startseite", menu: "Speisekarte", cart: "Warenkorb", orders: "Bestellungen", profile: "Profil",
    account: "KONTO", preferences: "EINSTELLUNGEN", support: "SUPPORT",
    personalInformation: "Persönliche Daten", savedAddresses: "Gespeicherte Adressen",
    favorites: "Favoriten", orderHistory: "Bestellverlauf", paymentMethods: "Zahlungsmethoden",
    promoCodes: "Aktionscodes", darkMode: "Dunkelmodus", language: "Sprache",
    notifications: "Benachrichtigungen", helpCenter: "Hilfecenter", contactUs: "Kontakt",
    aboutSeaGull: "Über Sea Gull", signOut: "Abmelden", signInRegister: "Anmelden / Registrieren",
    deleteAccount: "Konto löschen", loyaltyPoints: "Treuepunkte", worth: "Wert EGP",
    bestSellers: "Bestseller", allCategories: "Alle Kategorien", viewAll: "Alle anzeigen",
    addToCart: "In den Warenkorb", orderNow: "Jetzt bestellen", addedToCart: "Zum Warenkorb hinzugefügt",
    myCart: "Mein Warenkorb", emptyCart: "Ihr Warenkorb ist leer", browseMenu: "Menü durchsuchen",
    checkout: "Zur Kasse", subtotal: "Zwischensumme", deliveryFee: "Liefergebühr",
    total: "Gesamt", placeOrder: "Bestellung aufgeben",
    myOrders: "Meine Bestellungen", noOrders: "Noch keine Bestellungen", trackOrder: "Bestellung verfolgen",
    orderDetails: "Bestelldetails", myFavorites: "Meine Favoriten", noFavorites: "Noch keine Favoriten",
    selectLanguage: "Wählen Sie Ihre bevorzugte Sprache. Alle 4 Sprachen werden jetzt unterstützt.",
    languageUpdated: "Sprache aktualisiert", restartRequired: "Bitte starten Sie die App neu, um Änderungen anzuwenden.",
    deleteAccountTitle: "Konto löschen", deleteAccountMsg: "Dadurch werden Ihr Konto und alle Ihre Daten dauerhaft gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.",
    deleteAccountConfirm: "Ja, löschen", cancel: "Abbrechen", confirm: "Bestätigen",
    save: "Speichern", back: "Zurück", loading: "Laden...",
    searchMenu: "Menü durchsuchen", searchPlaceholder: "Gerichte, Kategorien suchen…",
    today: "Heute", thisWeek: "Diese Woche", all: "Alle",
    pending: "Ausstehend", confirmed: "Bestätigt", preparing: "In Vorbereitung",
    onTheWay: "Unterwegs", delivered: "Geliefert", cancelled: "Storniert",
    address: "Adresse", notes: "Notizen", optional: "Optional",
    version: "Sea Gull Restaurants v1.0",
    exploreMenu: "Entdecken Sie unser Meeresfrüchte-Menü",
    limitedOffer: "SONDERANGEBOT", featured: "Empfohlen", clearAll: "Alle löschen",
    orderSummary: "Bestellübersicht", serviceFee: "Servicegebühr", taxLabel: "Steuer (14%)",
    proceedToCheckout: "Zur Kasse", ourMenu: "Unsere Speisekarte",
    signInToSeeOrders: "Melden Sie sich an, um Ihre Bestellungen zu sehen", signIn: "Anmelden",
    keepTrack: "Verfolgen Sie Ihre Bestellungen und Lieferungen",
    applyPromo: "Gutschein / Promo-Code eingeben",
    specialInstructions: "Besondere Anweisungen (optional)...",
    reorder: "Erneut bestellen", track: "Verfolgen", moreItems: "weitere Artikel",
    paymentPending: "Zahlung ausstehend", paymentConfirmed: "Zahlung bestätigt",
    readyForPickup: "Zur Abholung bereit", deliveryFailed: "Lieferung fehlgeschlagen",
    refundPending: "Erstattung ausstehend", orderPlaced: "Bestellung aufgegeben",
    accepted: "Angenommen", packed: "Verpackt", waitingRider: "Wartet auf Fahrer",
    riderAssigned: "Fahrer zugeteilt", pickedUp: "Abgeholt",
    nearCustomer: "Fast da", arrived: "Angekommen",
    completed: "Abgeschlossen", refunded: "Erstattet",
  },
};

interface LanguageContextType {
  lang: LangCode;
  t: Translation;
  isRTL: boolean;
  setLanguage: (code: LangCode) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  t: translations.en,
  isRTL: false,
  setLanguage: async () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<LangCode>("en");

  useEffect(() => {
    AsyncStorage.getItem("app_language").then((saved) => {
      if (saved && translations[saved as LangCode]) {
        const code = saved as LangCode;
        setLang(code);
        const shouldBeRTL = code === "ar";
        if (I18nManager.isRTL !== shouldBeRTL) {
          I18nManager.forceRTL(shouldBeRTL);
        }
      }
    });
  }, []);

  const setLanguage = useCallback(async (code: LangCode) => {
    setLang(code);
    await AsyncStorage.setItem("app_language", code);
    const shouldBeRTL = code === "ar";
    if (I18nManager.isRTL !== shouldBeRTL) {
      I18nManager.forceRTL(shouldBeRTL);
    }
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, t: translations[lang], isRTL: lang === "ar", setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
